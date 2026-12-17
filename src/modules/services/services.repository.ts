import { prisma } from '../../core/prisma';
export const servicesRepository = {
  list: () =>
    prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    }),
  findBySlug: (slug: string) =>
    prisma.serviceCategory.findUnique({ where: { slug } }),
  findById: (id: string) =>
    prisma.serviceCategory.findUnique({ where: { id } }),
  create: (data: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
  }) => prisma.serviceCategory.create({ data }),
  update: (
    id: string,
    data: {
      name?: string;
      description?: string;
      icon?: string;
      active?: boolean;
    },
  ) => prisma.serviceCategory.update({ where: { id }, data }),
};
