import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

// SAFETY GUARD: Verify we are using the local dev database
const expectedDbUrl = "file:./dev.db";
const envPath = path.join(process.cwd(), ".env");

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const dbUrlLine = envContent.split("\n").find((line) => line.trim().startsWith("DATABASE_URL="));
  if (dbUrlLine) {
    const dbUrl = dbUrlLine.split("=")[1]?.replace(/['"]/g, "").trim();
    if (dbUrl !== expectedDbUrl) {
      console.error(`[ABORT] DATABASE_URL in .env is "${dbUrl}", expected "${expectedDbUrl}".`);
      process.exit(1);
    }
  } else {
    console.error("[ABORT] DATABASE_URL not found in .env.");
    process.exit(1);
  }
} else {
  console.error("[ABORT] .env file not found.");
  process.exit(1);
}

if (process.env.DATABASE_URL && process.env.DATABASE_URL !== expectedDbUrl) {
  console.error(`[ABORT] Process environment DATABASE_URL is "${process.env.DATABASE_URL}", expected "${expectedDbUrl}".`);
  process.exit(1);
}

process.env.DATABASE_URL = expectedDbUrl;

const prisma = new PrismaClient();

const categories: { name: string; slug: string; sortOrder: number }[] = [
  { name: "Gynaecology", slug: "gynaecology", sortOrder: 0 },
  { name: "Wounds", slug: "wounds", sortOrder: 1 },
  { name: "Urology", slug: "urology", sortOrder: 2 },
  { name: "Ophthalmology", slug: "ophthalmology", sortOrder: 3 },
  { name: "Rheumatology", slug: "rheumatology", sortOrder: 4 },
  { name: "Pulmonology", slug: "pulmonology", sortOrder: 5 },
  { name: "Virology", slug: "virology", sortOrder: 6 },
  { name: "Diabetes", slug: "diabetes", sortOrder: 7 },
  { name: "Nutrition and Wellness", slug: "nutrition-and-wellness", sortOrder: 8 },
  { name: "Endocrinology", slug: "endocrinology", sortOrder: 9 },
  { name: "Neurology", slug: "neurology", sortOrder: 10 },
  { name: "Oncology", slug: "oncology", sortOrder: 11 },
  { name: "Orthopaedics", slug: "orthopaedics", sortOrder: 12 },
  { name: "Hematology", slug: "hematology", sortOrder: 13 },
  { name: "Infectious Disease", slug: "infectious-disease", sortOrder: 14 },
  { name: "COVID TEST", slug: "covid-test", sortOrder: 15 },
  { name: "Cardiology", slug: "cardiology", sortOrder: 16 },
  { name: "Nephrology", slug: "nephrology", sortOrder: 17 },
  { name: "Others", slug: "others", sortOrder: 18 },
  { name: "Dermatology", slug: "dermatology", sortOrder: 19 },
  { name: "Gastroenterology", slug: "gastroenterology", sortOrder: 20 },
  { name: "Hepatology", slug: "hepatology", sortOrder: 21 },
];

const conditions: { name: string; slug: string; sortOrder: number }[] = [
  { name: "Anti Cancer", slug: "anti-cancer", sortOrder: 0 },
  { name: "Antiviral", slug: "antiviral", sortOrder: 1 },
  { name: "Kidney Disease", slug: "kidney-disease", sortOrder: 2 },
  { name: "Heart Disorder", slug: "heart-disorder", sortOrder: 3 },
  { name: "Transplant", slug: "transplant", sortOrder: 4 },
  { name: "HIV/AIDS", slug: "hiv-aids", sortOrder: 5 },
  { name: "Women's Health", slug: "womens-health", sortOrder: 6 },
  { name: "Antibacterials", slug: "antibacterials", sortOrder: 7 },
  { name: "Osteoporosis", slug: "osteoporosis", sortOrder: 8 },
  { name: "Nutrient Deficiency", slug: "nutrient-deficiency", sortOrder: 9 },
  { name: "Antifungal", slug: "antifungal", sortOrder: 10 },
  { name: "Hepatitis", slug: "hepatitis", sortOrder: 11 },
  { name: "Injections & Vaccine", slug: "injections-and-vaccine", sortOrder: 12 },
  { name: "Liver Disease", slug: "liver-disease", sortOrder: 13 },
  { name: "Arthritis", slug: "arthritis", sortOrder: 14 },
  { name: "Respiratory Disorder", slug: "respiratory-disorder", sortOrder: 15 },
  { name: "Anticoagulants", slug: "anticoagulants", sortOrder: 16 },
  { name: "Skin Care", slug: "skin-care", sortOrder: 17 },
  { name: "Immune Disorder", slug: "immune-disorder", sortOrder: 18 },
  { name: "Others", slug: "others", sortOrder: 19 },
  { name: "Allergy Medication", slug: "allergy-medication", sortOrder: 20 },
  { name: "Anaesthetics", slug: "anaesthetics", sortOrder: 21 },
  { name: "Diabetes Mellitus", slug: "diabetes-mellitus", sortOrder: 22 },
  { name: "Anemia", slug: "anemia", sortOrder: 23 },
  { name: "Hypertension", slug: "hypertension", sortOrder: 24 },
  { name: "Alzheimers", slug: "alzheimers", sortOrder: 25 },
  { name: "Nerve Disorder", slug: "nerve-disorder", sortOrder: 26 },
  { name: "Sexual Wellness", slug: "sexual-wellness", sortOrder: 27 },
  { name: "Blood Disorder", slug: "blood-disorder", sortOrder: 28 },
  { name: "Multiple Sclerosis", slug: "multiple-sclerosis", sortOrder: 29 },
  { name: "Immunoglobulins", slug: "immunoglobulins", sortOrder: 30 },
  { name: "Iron Deficiency", slug: "iron-deficiency", sortOrder: 31 },
  { name: "Medical Aid", slug: "medical-aid", sortOrder: 32 },
  { name: "Hair Loss", slug: "hair-loss", sortOrder: 33 },
  { name: "CBD", slug: "cbd", sortOrder: 34 },
  { name: "Mental Wellness", slug: "mental-wellness", sortOrder: 35 },
  { name: "IVF", slug: "ivf", sortOrder: 36 },
  // SSG-specific preserved conditions
  { name: "Diabetes", slug: "diabetes", sortOrder: 37 },
  { name: "Rheumatoid Arthritis", slug: "rheumatoid-arthritis", sortOrder: 38 },
  { name: "Infections", slug: "infections", sortOrder: 39 },
  { name: "Hemophilia", slug: "hemophilia", sortOrder: 40 },
];

async function seedCategories() {
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        isActive: true,
      },
    });
  }
}

async function seedConditions() {
  for (const cond of conditions) {
    await prisma.condition.upsert({
      where: { slug: cond.slug },
      update: {},
      create: {
        name: cond.name,
        slug: cond.slug,
        shortDescription: `Browse medicines used for ${cond.name.toLowerCase()}.`,
        sortOrder: cond.sortOrder,
        isPublished: true,
      },
    });
  }
}

async function main() {
  await seedCategories();
  await seedConditions();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
