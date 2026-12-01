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
    return;
  }

  const prisma = new PrismaClient({
    datasources: { db: { url: directUrl } },
  });

  try {
    const existingFights = await prisma.fight.count();
    if (existingFights === 0) {
      console.log("🥊 [auto-seed] Cargando cartelera oficial inicial...");
      await prisma.$disconnect();
      execSync("npx tsx prisma/seed.ts", {
        stdio: "inherit",
        env: { ...process.env, DATABASE_URL: directUrl },
      });
      return;
    }

    // Migración suave única V1 (banca 1000 + textos informales) -> V2 (banca 100 realista + textos oficiales)
    const config = await prisma.eventConfig.findUnique({
      where: { id: "singleton" },
    });

    if (config && config.initialVCoins === 1000) {
      console.log("⚡ [auto-upgrade V2] Actualizando textos a formato oficial y escalando importes a base 100...");
      await prisma.eventConfig.update({
        where: { id: "singleton" },
        data: {
          eventName: "La Veladita del Año I",
          subtitle: "Cartelera Oficial · 5 Combates a 4 Asaltos",
          rulesText:
            "4 asaltos por combate · 45 segundos de descanso · Puntuación oficial 10-Point Must.",
          announcementBanner: "",
          initialVCoins: 100,
        },
      });

      const cleanFights = [
        { slug: "nico-vs-tomi", title: "Combate 1", category: "Peso Welter · 4 Asaltos" },
        { slug: "xavi-vs-piccino", title: "Combate 2", category: "Peso Ligero · 4 Asaltos" },
        { slug: "leo-vs-michelle", title: "Combate 3", category: "Peso Pluma · 4 Asaltos" },
        { slug: "josema-vs-salva", title: "Combate 4 · Co-Main Event", category: "Peso Medio · 4 Asaltos" },
        { slug: "loren-vs-boro", title: "Combate 5 · Main Event", category: "Estelar · 4 Asaltos" },
      ];
      for (const cf of cleanFights) {
        await prisma.fight.updateMany({
          where: { slug: cf.slug },
          data: { title: cf.title, category: cf.category },
        });
      }

      const cleanQuotes: Record<string, { quote: string; cornerCoach: string }> = {
        nico: { quote: "Velocidad de manos y precisión desde el primer campanazo.", cornerCoach: "Esquina Roja" },
        tomi: { quote: "Presión continua en la corta distancia durante los cuatro asaltos.", cornerCoach: "Esquina Azul" },
        xavi: { quote: "Control de distancia, guardia zurda y golpeo selectivo.", cornerCoach: "Esquina Roja" },
        piccino: { quote: "Ritmo alto e intercambio explosivo desde el centro del ring.", cornerCoach: "Esquina Azul" },
        leo: { quote: "Guardia firme, fondo físico y dominio del tempo.", cornerCoach: "Esquina Roja" },
        michelle: { quote: "Desplazamiento lateral rápido y respuesta inmediata al fallo.", cornerCoach: "Esquina Azul" },
        josema: { quote: "Potencia de golpeo en cada cruce buscando cerrar antes del límite.", cornerCoach: "Esquina Roja" },
        salva: { quote: "Defensa sólida en los primeros asaltos y desgaste progresivo.", cornerCoach: "Esquina Azul" },
        loren: { quote: "Preparado al cien por cien para liderar el combate estelar de la noche.", cornerCoach: "Esquina Roja · Main Event" },
        boro: { quote: "Mentalidad ganadora para llevarse el Main Event sin dejar dudas.", cornerCoach: "Esquina Azul · Main Event" },
      };
      for (const [slug, meta] of Object.entries(cleanQuotes)) {
        await prisma.fighter.updateMany({
          where: { slug },
          data: { quote: meta.quote, cornerCoach: meta.cornerCoach },
        });
      }

      const users = await prisma.user.findMany();
      for (const u of users) {
        await prisma.user.update({
          where: { id: u.id },
          data: { balance: Math.max(10, Math.round(u.balance / 10)) },
        });
      }

      const bets = await prisma.bet.findMany();
      for (const b of bets) {
        await prisma.bet.update({
          where: { id: b.id },
          data: {
            amount: Math.max(5, Math.round(b.amount / 10)),
            payout: b.payout ? Math.max(5, Math.round(b.payout / 10)) : null,
            message: null,
          },
        });
      }
      console.log("✅ [auto-upgrade V2] Actualización completada.");
    }
  } catch (err) {
    console.warn(
      "⚠️ [auto-seed] Aviso:",
      err instanceof Error ? err.message : err
    );
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

main();
