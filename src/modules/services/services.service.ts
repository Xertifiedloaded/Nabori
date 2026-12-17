import { servicesRepository } from './services.repository';
import { AppError } from '../../core/errors';
import { prisma } from '../../core/prisma';
export const servicesService = {
  async list() {
    const categories = await servicesRepository.list();
    return Promise.all(
      categories.map(async (category) => ({
        ...category,
        workerCount: await prisma.workerProfile.count({
          where: {
            status: 'APPROVED',
            available: true,
            serviceIds: { has: category.id },
          },
        }),
      })),
    );
  },
  async workers(slug: string) {
    const category = await servicesRepository.findBySlug(slug);
    if (!category) throw new AppError(404, 'Service not found');
    return prisma.user.findMany({
      where: {
        role: 'WORKER',
        status: 'ACTIVE',
        workerProfile: {
          status: 'APPROVED',
          available: true,
          serviceIds: { has: category.id },
        },
      },
      omit: { passwordHash: true, googleId: true },
      include: { workerProfile: true },
      orderBy: { averageRating: 'desc' },
    });
  },
  async get(slug: string) {
    const service = await servicesRepository.findBySlug(slug);
    if (!service) throw new AppError(404, 'Service not found');
    return service;
  },
  create: (data: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
  }) => servicesRepository.create(data),
  update: (
    id: string,
    data: {
      name?: string;
      description?: string;
      icon?: string;
      active?: boolean;
    },
  ) => servicesRepository.update(id, data),
};
