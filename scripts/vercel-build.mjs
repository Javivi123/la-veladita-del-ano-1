import { execSync } from "node:child_process";

function run(cmd, customEnv = process.env) {
  console.log(`\n▶ Ejecutando: ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: customEnv });
}

// 1. Generar siempre el cliente de Prisma
run("npx prisma generate");

// 2. Si estamos en Vercel (o se pide AUTO_DB_SETUP=1) y hay URL de Postgres, aplicar migraciones + seed inicial si está vacía
const directDbUrl =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;

const isVercel = Boolean(process.env.VERCEL);

if (isVercel && directDbUrl) {
  console.log("⚡ Entorno Vercel con PostgreSQL detectado: sincronizando esquema...");
  const dbEnv = { ...process.env, DATABASE_URL: directDbUrl };

  try {
    run("npx prisma migrate deploy", dbEnv);
  } catch {
    console.warn(
      "⚠️ prisma migrate deploy falló (posible conexión con pooler). Reintentando con prisma db push..."
    );
    try {
      run("npx prisma db push --skip-generate", dbEnv);
    } catch (pushErr) {
      console.warn(
        "⚠️ No se pudo sincronizar automáticamente el esquema durante el build:",
        pushErr?.message || pushErr
      );
    }
  }

  try {
    run("npx tsx prisma/seed-if-empty.ts", dbEnv);
  } catch (seedErr) {
    console.warn("⚠️ Aviso en seed-if-empty:", seedErr?.message || seedErr);
  }
} else if (isVercel && !directDbUrl) {
  console.warn(
    "⚠️ Aviso: Aún no has conectado PostgreSQL en Vercel (Pestaña Storage -> Neon -> Connect). La web compilará mostrando el asistente de conexión."
  );
}

// 3. Compilar la aplicación Next.js
run("npx next build");
