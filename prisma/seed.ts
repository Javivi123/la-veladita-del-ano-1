import { PrismaClient, FightOutcome } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateFightOdds } from "../src/lib/odds";

const prisma = new PrismaClient();

async function main() {
  console.log("🥊 Inicializando base de datos oficial — LA VELADITA DEL AÑO I...");

  await prisma.bet.deleteMany();
  await prisma.judgeScorecard.deleteMany();
  await prisma.user.updateMany({ data: { fighterId: null } });
  await prisma.fight.deleteMany();
  await prisma.fighter.deleteMany();
  await prisma.user.deleteMany();
  await prisma.eventConfig.deleteMany();

  // 1. Configuración oficial del evento (números realistas: banca inicial 100 PTS)
  await prisma.eventConfig.create({
    data: {
      id: "singleton",
      eventName: "La Veladita del Año I",
      subtitle: "Cartelera Oficial · 5 Combates a 4 Asaltos",
      eventDate: new Date("2026-12-12T18:00:00+01:00"),
      location: "Recinto Casa de Guille",
      roundsPerFight: 4,
      restSeconds: 45,
      roundDurationSeconds: 120,
      rulesText:
        "4 asaltos por combate · 45 segundos de descanso · Puntuación oficial 10-Point Must.",
      announcementBanner: "",
      allowFighterSelfBet: false,
      initialVCoins: 100,
    },
  });

  // 2. Perfiles Oficiales de los 10 Peleadores
  const fightersData = [
    {
      slug: "nico",
      name: "Nico",
      nickname: "El Relámpago",
      photoUrl: "/fighters/nico.svg",
      weightKg: 67.5,
      heightCm: 176,
      reachCm: 179,
      age: 18,
      stance: "Diestro",
      style: "Velocidad y Contraataque",
      cornerCoach: "Esquina Roja",
      quote: "Velocidad de manos y precisión desde el primer campanazo.",
    },
    {
      slug: "tomi",
      name: "Tomi",
      nickname: "El Tanque",
      photoUrl: "/fighters/tomi.svg",
      weightKg: 69.0,
      heightCm: 174,
      reachCm: 175,
      age: 18,
      stance: "Diestro",
      style: "Presión Constante",
      cornerCoach: "Esquina Azul",
      quote: "Presión continua en la corta distancia durante los cuatro asaltos.",
    },
    {
      slug: "xavi",
      name: "Xavi",
      nickname: "El Cirujano",
      photoUrl: "/fighters/xavi.svg",
      weightKg: 65.5,
      heightCm: 178,
      reachCm: 181,
      age: 18,
      stance: "Zurdo",
      style: "Larga Distancia",
      cornerCoach: "Esquina Roja",
      quote: "Control de distancia, guardia zurda y golpeo selectivo.",
    },
    {
      slug: "piccino",
      name: "Piccino",
      nickname: "La Tormenta",
      photoUrl: "/fighters/piccino.svg",
      weightKg: 66.0,
      heightCm: 173,
      reachCm: 174,
      age: 18,
      stance: "Diestro",
      style: "Ofensivo",
      cornerCoach: "Esquina Azul",
      quote: "Ritmo alto e intercambio explosivo desde el centro del ring.",
    },
    {
      slug: "leo",
      name: "Leo",
      nickname: "El León",
      photoUrl: "/fighters/leo.svg",
      weightKg: 64.0,
      heightCm: 175,
      reachCm: 177,
      age: 18,
      stance: "Diestro",
      style: "Boxeo Clásico",
      cornerCoach: "Esquina Roja",
      quote: "Guardia firme, fondo físico y dominio del tempo.",
    },
    {
      slug: "michelle",
      name: "Michelle",
      nickname: "La Víbora",
      photoUrl: "/fighters/michelle.svg",
      weightKg: 62.5,
      heightCm: 171,
      reachCm: 173,
      age: 18,
      stance: "Ambidiestra",
      style: "Esquiva y Contragolpe",
      cornerCoach: "Esquina Azul",
      quote: "Desplazamiento lateral rápido y respuesta inmediata al fallo.",
    },
    {
      slug: "josema",
      name: "Josema",
      nickname: "El Martillo",
      photoUrl: "/fighters/josema.svg",
      weightKg: 73.0,
      heightCm: 180,
      reachCm: 183,
      age: 18,
      stance: "Diestro",
      style: "Pegador",
      cornerCoach: "Esquina Roja",
      quote: "Potencia de golpeo en cada cruce buscando cerrar antes del límite.",
    },
    {
      slug: "salva",
      name: "Salva",
      nickname: "El Muro",
      photoUrl: "/fighters/salva.svg",
      weightKg: 72.5,
      heightCm: 179,
      reachCm: 180,
      age: 18,
      stance: "Zurdo",
      style: "Defensa y Gancho",
      cornerCoach: "Esquina Azul",
      quote: "Defensa sólida en los primeros asaltos y desgaste progresivo.",
    },
    {
      slug: "loren",
      name: "Loren",
      nickname: "El Elegido",
      photoUrl: "/fighters/loren.svg",
      weightKg: 71.0,
      heightCm: 181,
      reachCm: 185,
      age: 18,
      stance: "Diestro",
      style: "Completo",
      cornerCoach: "Esquina Roja · Main Event",
      quote: "Preparado al cien por cien para liderar el combate estelar de la noche.",
    },
    {
      slug: "boro",
      name: "Boro",
      nickname: "El Jefe Final",
      photoUrl: "/fighters/boro.svg",
      weightKg: 71.5,
      heightCm: 180,
      reachCm: 184,
      age: 18,
      stance: "Diestro",
      style: "Agresivo",
      cornerCoach: "Esquina Azul · Main Event",
      quote: "Mentalidad ganadora para llevarse el Main Event sin dejar dudas.",
    },
  ];

  const fightersBySlug: Record<string, { id: string; name: string; slug: string }> = {};
  for (const data of fightersData) {
    const created = await prisma.fighter.create({ data });
    fightersBySlug[data.slug] = created;
  }

  // 3. Cartelera Oficial (Combates 1 a 5)
  const fightsData = [
    {
      slug: "nico-vs-tomi",
      orderIndex: 1,
      title: "Combate 1",
      category: "Peso Welter · 4 Asaltos",
      isMainEvent: false,
      redSlug: "nico",
      blueSlug: "tomi",
    },
    {
      slug: "xavi-vs-piccino",
      orderIndex: 2,
      title: "Combate 2",
      category: "Peso Ligero · 4 Asaltos",
      isMainEvent: false,
      redSlug: "xavi",
      blueSlug: "piccino",
    },
    {
      slug: "leo-vs-michelle",
      orderIndex: 3,
      title: "Combate 3",
      category: "Peso Pluma · 4 Asaltos",
      isMainEvent: false,
      redSlug: "leo",
      blueSlug: "michelle",
    },
    {
      slug: "josema-vs-salva",
      orderIndex: 4,
      title: "Combate 4 · Co-Main Event",
      category: "Peso Medio · 4 Asaltos",
      isMainEvent: false,
      redSlug: "josema",
      blueSlug: "salva",
    },
    {
      slug: "loren-vs-boro",
      orderIndex: 5,
      title: "Combate 5 · Main Event",
      category: "Estelar · 4 Asaltos",
      isMainEvent: true,
      redSlug: "loren",
      blueSlug: "boro",
    },
  ];

  const fightsBySlug: Record<
    string,
    { id: string; slug: string; redFighterId: string; blueFighterId: string }
  > = {};

  for (const f of fightsData) {
    const created = await prisma.fight.create({
      data: {
        slug: f.slug,
        orderIndex: f.orderIndex,
        title: f.title,
        category: f.category,
        isMainEvent: f.isMainEvent,
        rounds: 4,
        status: "APUESTAS_ABIERTAS",
        redFighterId: fightersBySlug[f.redSlug].id,
        blueFighterId: fightersBySlug[f.blueSlug].id,
      },
    });
    fightsBySlug[f.slug] = created;
  }

  const adminHash = await bcrypt.hash("veladita2026", 10);
  const judgeHash = await bcrypt.hash("juez2026", 10);
  const fighterHash = await bcrypt.hash("boxeo2026", 10);
  const userHash = await bcrypt.hash("amigos2026", 10);

  await prisma.user.create({
    data: {
      username: "admin",
      displayName: "Organización",
      passwordHash: adminHash,
      role: "ADMIN",
      isVip: true,
      balance: 500,
    },
  });

  await prisma.user.create({
    data: {
      username: "juez1",
      displayName: "Juez Oficial 1",
      passwordHash: judgeHash,
      role: "JUDGE",
      balance: 100,
    },
  });

  await prisma.user.create({
    data: {
      username: "juez2",
      displayName: "Juez Oficial 2",
      passwordHash: judgeHash,
      role: "JUDGE",
      balance: 100,
    },
  });

  const fighterUsersBySlug: Record<string, { id: string }> = {};
  for (const data of fightersData) {
    const fighterRecord = fightersBySlug[data.slug];
    const u = await prisma.user.create({
      data: {
        username: data.slug,
        displayName: data.name,
        passwordHash: fighterHash,
        role: "FIGHTER",
        fighterId: fighterRecord.id,
        balance: 100,
      },
    });
    fighterUsersBySlug[data.slug] = u;
  }

  const guille = await prisma.user.create({
    data: {
      username: "guille",
      displayName: "Guille",
      passwordHash: userHash,
      role: "USER",
      isVip: true,
      balance: 100,
    },
  });

  const marcos = await prisma.user.create({
    data: {
      username: "marcos",
      displayName: "Marcos",
      passwordHash: userHash,
      role: "USER",
      balance: 100,
    },
  });

  const lucia = await prisma.user.create({
    data: {
      username: "lucia",
      displayName: "Lucía",
      passwordHash: userHash,
      role: "USER",
      balance: 100,
    },
  });

  const seedBets: Array<{
    userId: string;
    fightSlug: string;
    corner: FightOutcome;
    amount: number;
    minutesAgo: number;
  }> = [
    { userId: guille.id, fightSlug: "loren-vs-boro", corner: "RED", amount: 25, minutesAgo: 80 },
    { userId: marcos.id, fightSlug: "loren-vs-boro", corner: "BLUE", amount: 20, minutesAgo: 68 },
    { userId: lucia.id, fightSlug: "loren-vs-boro", corner: "RED", amount: 15, minutesAgo: 54 },
    { userId: marcos.id, fightSlug: "nico-vs-tomi", corner: "RED", amount: 20, minutesAgo: 46 },
    { userId: lucia.id, fightSlug: "nico-vs-tomi", corner: "BLUE", amount: 15, minutesAgo: 39 },
    { userId: fighterUsersBySlug["boro"].id, fightSlug: "nico-vs-tomi", corner: "RED", amount: 20, minutesAgo: 31 },
    { userId: guille.id, fightSlug: "xavi-vs-piccino", corner: "BLUE", amount: 15, minutesAgo: 24 },
    { userId: lucia.id, fightSlug: "xavi-vs-piccino", corner: "RED", amount: 25, minutesAgo: 18 },
    { userId: marcos.id, fightSlug: "leo-vs-michelle", corner: "BLUE", amount: 20, minutesAgo: 12 },
    { userId: fighterUsersBySlug["loren"].id, fightSlug: "josema-vs-salva", corner: "RED", amount: 25, minutesAgo: 6 },
  ];

  const poolTracker: Record<string, { red: number; blue: number }> = {};
  for (const slug of Object.keys(fightsBySlug)) {
    poolTracker[slug] = { red: 0, blue: 0 };
  }

  for (const b of seedBets) {
    const fight = fightsBySlug[b.fightSlug];
    const currentPools = poolTracker[b.fightSlug];
    const nextRed = b.corner === "RED" ? currentPools.red + b.amount : currentPools.red;
    const nextBlue = b.corner === "BLUE" ? currentPools.blue + b.amount : currentPools.blue;
    const oddsSummary = calculateFightOdds(nextRed, nextBlue);
    const oddsSnapshot = b.corner === "RED" ? oddsSummary.redOdds : oddsSummary.blueOdds;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: b.userId },
        data: { balance: { decrement: b.amount } },
      }),
      prisma.bet.create({
        data: {
          userId: b.userId,
          fightId: fight.id,
          pickedCorner: b.corner,
          pickedFighterId: b.corner === "RED" ? fight.redFighterId : fight.blueFighterId,
          amount: b.amount,
          oddsAtPlacement: oddsSnapshot,
          createdAt: new Date(Date.now() - b.minutesAgo * 60 * 1000),
        },
      }),
    ]);

    currentPools.red = nextRed;
    currentPools.blue = nextBlue;
  }

  console.log("✅ Seed oficial completado.");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
