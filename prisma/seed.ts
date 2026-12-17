import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const services = [
  'Hair Styling and Braiding',
  'Solar Installation',
  'Barbering',
  'Plumbing',
  'Electrical Services',
  'Carpentry',
  'Painting',
  'House Cleaning',
  'AC Installation and Repairs',
  'Tiling',
  'Welding and Fabrication',
  'POP and Ceiling Installation',
  'Generator Repairs',
  'Refrigerator Repairs',
  'Laundry and Dry Cleaning',
  'Pest Control',
  'Fumigation',
  'Gardening and Landscaping',
  'Moving and Relocation',
  'Furniture Making',
  'Furniture Repairs',
  'Interior Decoration',
  ' CCTV Installation',
  'DSTV and Satellite Installation',
  'Internet and Network Installation',
  'Phone Repairs',
  'Computer Repairs',
  'Appliance Repairs',
  'Automobile Mechanics',
  'Auto Electrician',
  'Car Wash and Detailing',
  'Tyre and Vulcanizing Services',
  'Panel Beating',
  'Home Nursing',
  'Caregiving',
  'Tutoring',
  'Makeup Artistry',
  'Photography',
  'Videography',
  'Event Planning',
  'Catering',
  'Baking',
  'Tailoring and Fashion Design',
  'Shoe Making and Repairs',
  'Cleaning Services',
  'Water Tank Installation',
  'Borehole Drilling and Repairs',
  'Roofing',
  'Glass and Aluminum Works',
  'Locksmith Services',
  'Delivery and Errands',
  'Pool Maintenance',
  'General Handyman Services',
];
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
async function main() {
  for (const [index, name] of services.entries())
    await prisma.serviceCategory.upsert({
      where: { slug: slugify(name) },
      update: { name, sortOrder: index + 1, active: true },
      create: { name, slug: slugify(name), sortOrder: index + 1, active: true },
    });
  console.info(`Seeded ${services.length} service categories`);
}
main().finally(() => prisma.$disconnect());
