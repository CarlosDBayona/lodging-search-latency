import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const cities = [
  'Madrid',
  'Barcelona',
  'Valencia',
  'Sevilla',
  'Lisboa',
  'Porto',
  'Bogotá',
  'Ciudad de México',
  'Buenos Aires',
  'Santiago',
];

const hotelPrefixes = [
  'Hotel',
  'Suites',
  'Residencia',
  'Boutique',
  'Lodge',
  'Inn',
  'Stay',
  'Plaza',
];

const hotelNames = [
  'Central',
  'Vista',
  'Gran Sol',
  'Mirador',
  'Norte',
  'Pacífico',
  'Atlántico',
  'Colonial',
  'Terraza',
  'Jardín',
];

const amenitiesPool = [
  'wifi',
  'pool',
  'gym',
  'spa',
  'parking',
  'breakfast',
  'pet-friendly',
  'workspace',
  'airport-shuttle',
  'restaurant',
];

function randomFrom<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function uniqueAmenities(): string[] {
  const amount = 3 + Math.floor(Math.random() * 4);
  const picked = new Set<string>();

  while (picked.size < amount) {
    picked.add(randomFrom(amenitiesPool));
  }

  return [...picked];
}

function buildAvailabilityRange() {
  const start = new Date();
  start.setDate(start.getDate() - Math.floor(Math.random() * 20));

  const end = new Date(start);
  end.setDate(start.getDate() + 180 + Math.floor(Math.random() * 90));

  return { start, end };
}

async function main() {
  await prisma.hotel.deleteMany();

  const hotels = Array.from({ length: 500 }).map((_, index) => {
    const city = randomFrom(cities);
    const { start, end } = buildAvailabilityRange();

    return {
      name: `${randomFrom(hotelPrefixes)} ${randomFrom(hotelNames)} ${index + 1}`,
      city,
      capacity: 1 + Math.floor(Math.random() * 8),
      pricePerNight: 40 + Math.floor(Math.random() * 260),
      rating: Number((3 + Math.random() * 2).toFixed(1)),
      amenities: uniqueAmenities(),
      availableFrom: start,
      availableTo: end,
    };
  });

  await prisma.hotel.createMany({
    data: hotels,
  });

  console.log(`Seed completado: ${hotels.length} hoteles creados.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
