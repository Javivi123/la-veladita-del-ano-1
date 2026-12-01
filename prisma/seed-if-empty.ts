import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";

const directUrl =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;

async function main() {
  if (!directUrl) {
    console.log(
      "ℹ️ [auto-seed] Sin DATABASE_URL configurada todavía en entorno; se omite seed inicial."
    );
    return;
  }

  const prisma = new PrismaClient({
    datasources: { db: { url: directUrl } },
  });

  try {
    const existingFights = await prisma.fight.count();
    if (existingFights > 0) {
      console.log(
        `ℹ️ [auto-seed] La base de datos ya tiene ${existingFights} combates cargados. Se conservan todos los datos actuales.`
      );
      return;
    }

    console.log(
      "🥊 [auto-seed] Base de datos nueva detectada. Cargando cartelera oficial de La Veladita del Año 1..."
    );
    await prisma.$disconnect();

    execSync("npx tsx prisma/seed.ts", {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: directUrl },
    });
  } catch (err) {
    console.warn(
      "⚠️ [auto-seed] No se pudo verificar/poblar la BD en este paso:",
      err instanceof Error ? err.message : err
    );
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

main();
