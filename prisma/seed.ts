import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const starterConditions = [
  ["Oncology / Cancer", "Oncology"],
  ["Kidney Disease", "Kidney Disease"],
  ["Liver Disease / Hepatitis", "Liver Disease"],
  ["HIV / Antiviral", "HIV / Antiviral"],
  ["Heart Disorders", "Heart Disorders"],
  ["Diabetes", "Diabetes"],
  ["Rheumatoid Arthritis", "Rheumatoid Arthritis"],
  ["Osteoporosis", "Osteoporosis"],
  ["Multiple Sclerosis", "Multiple Sclerosis"],
  ["Transplant", "Transplant"],
  ["Hemophilia", "Hemophilia"],
  ["Infections", "Infections"],
] as const;

async function seedCategories() {
  const categories = [
    { name: "Life Saver", slug: "life-saver" },
  ];
  for (const { name, slug } of categories) {
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug, isActive: true },
    });
  }
}

async function seedConditions() {
  for (const [index, [name, slugName]] of starterConditions.entries()) {
    const slug = slugify(slugName);
    await prisma.condition.upsert({
      where: { slug },
      update: {},
      create: {
        name,
        slug,
        shortDescription: `Browse medicines used for ${name.toLowerCase()}.`,
        sortOrder: index,
        isPublished: true,
      },
    });
  }
}

seedCategories()
  .then(() => seedConditions())
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
