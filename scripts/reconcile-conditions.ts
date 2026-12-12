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

type RenameSpec = {
  oldSlug: string;
  expectedOldName: string;
  newName: string;
  newSlug: string;
};

const RENAMES: RenameSpec[] = [
  { oldSlug: "oncology", expectedOldName: "Oncology / Cancer", newName: "Anti Cancer", newSlug: "anti-cancer" },
  { oldSlug: "liver-disease", expectedOldName: "Liver Disease / Hepatitis", newName: "Liver Disease", newSlug: "liver-disease" },
  { oldSlug: "hiv-antiviral", expectedOldName: "HIV / Antiviral", newName: "HIV/AIDS", newSlug: "hiv-aids" },
  { oldSlug: "heart-disorders", expectedOldName: "Heart Disorders", newName: "Heart Disorder", newSlug: "heart-disorder" },
];

async function main() {
  await prisma.$transaction(async (tx) => {
    for (const r of RENAMES) {
      const isSameSlug = r.oldSlug === r.newSlug;
      const oldRecord = await tx.condition.findUnique({ where: { slug: r.oldSlug } });

      if (oldRecord) {
        // Found record at old slug
        if (oldRecord.name === r.newName && isSameSlug) {
          console.log(`[SKIP] "${r.newName}" already reconciled at "${r.newSlug}" (id: ${oldRecord.id})`);
          continue;
        }

        if (oldRecord.name !== r.expectedOldName) {
          throw new Error(
            `[ABORT] Slug "${r.oldSlug}" exists but name is "${oldRecord.name}", expected "${r.expectedOldName}" or "${r.newName}".`,
          );
        }

        if (!isSameSlug) {
          const collision = await tx.condition.findUnique({ where: { slug: r.newSlug } });
          if (collision) {
            throw new Error(
              `[ABORT] Destination slug "${r.newSlug}" already occupied by "${collision.name}".`,
            );
          }
        }

        await tx.condition.update({
          where: { id: oldRecord.id },
          data: { name: r.newName, slug: r.newSlug },
        });
        console.log(`[OK] Renamed "${oldRecord.name}" -> "${r.newName}" (slug: ${r.oldSlug} -> ${r.newSlug}, id: ${oldRecord.id})`);
      } else {
        // Old slug missing — check if already reconciled at new slug
        const reconciled = await tx.condition.findUnique({ where: { slug: r.newSlug } });
        if (reconciled && reconciled.name === r.newName) {
          console.log(`[SKIP] "${r.newName}" already reconciled at "${r.newSlug}" (id: ${reconciled.id})`);
          continue;
        }
        if (reconciled) {
          throw new Error(
            `[ABORT] Slug "${r.newSlug}" exists but name is "${reconciled.name}", expected "${r.newName}".`,
          );
        }
        throw new Error(
          `[ABORT] Neither old slug "${r.oldSlug}" nor reconciled slug "${r.newSlug}" found. Record may be missing.`,
        );
      }
    }
  });
  console.log("Reconciliation complete.");
}

main()
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .then(async () => {
    await prisma.$disconnect();
  });
