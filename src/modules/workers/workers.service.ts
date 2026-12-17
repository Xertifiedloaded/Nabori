import { workersRepository } from './workers.repository';
import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors';
import { Coordinates, distanceKm } from '../../core/geo';
export const workersService = {
  async list(query: {
    serviceId?: string;
    latitude?: number;
    longitude?: number;
    radiusKm?: number;
  }) {
    const workers = await workersRepository.list(query.serviceId);
    if (query.latitude === undefined || query.longitude === undefined)
      return workers;
    const origin = { latitude: query.latitude, longitude: query.longitude };
    return workers
      .map((worker) => {
        const location = worker.location as Coordinates | null;
        const distance = location ? distanceKm(origin, location) : null;
        return { ...worker, distanceKm: distance };
      })
      .filter(
        (worker) =>
          worker.distanceKm !== null &&
          worker.distanceKm <= (query.radiusKm ?? 30),
      )
      .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  },
  async profile(userId: string) {
    const user = await workersRepository.profile(userId);
    if (!user || user.role !== 'WORKER')
      throw new AppError(404, 'Worker not found');
    return user;
  },
  async update(
    userId: string,
    data: {
      headline?: string;
      yearsExperience?: number;
      serviceIds?: string[];
      portfolio?: string[];
      hourlyRate?: number;
      available?: boolean;
      serviceAreaKm?: number;
      latitude?: number;
      longitude?: number;
      city?: string;
      state?: string;
    },
  ) {
    const { latitude, longitude, city, state, ...profile } = data;
    if (profile.serviceIds?.length) {
      const count = await prisma.serviceCategory.count({
        where: { id: { in: profile.serviceIds }, active: true },
      });
      if (count !== profile.serviceIds.length)
        throw new AppError(400, 'One or more selected services are invalid');
    }
    await prisma.user.update({
      where: { id: userId },
      data: {
        city,
        state,
        ...(latitude !== undefined && longitude !== undefined
          ? { location: { latitude, longitude } }
          : {}),
      },
    });
    return workersRepository.updateProfile(userId, {
      ...profile,
      ...(profile.serviceIds?.length ? { status: 'PENDING_APPROVAL' } : {}),
    });
  },
};
