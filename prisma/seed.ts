import { PrismaClient, FightOutcome, BetMethodPick } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateFightOdds } from "../src/lib/odds";

const prisma = new PrismaClient();

async function main() {
  console.log("🥊 Iniciando seed de LA VELADITA DEL AÑO 1...");

  // Limpieza ordenada para que el seed sea repetible en desarrollo
  await prisma.bet.deleteMany();
  await prisma.judgeScorecard.deleteMany();
  await prisma.user.updateMany({ data: { fighterId: null } });
  await prisma.fight.deleteMany();
  await prisma.fighter.deleteMany();
  await prisma.user.deleteMany();
  await prisma.eventConfig.deleteMany();

  // 1. Configuración global del evento
  await prisma.eventConfig.create({
    data: {
      id: "singleton",
      eventName: "La Veladita del Año 1",
      subtitle: "Noche Oficial de Boxeo Amateur entre Amigos",
      // Sábado 12 de diciembre de 2026, 18:00 CET (UTC+1 -> 17:00 UTC)
      eventDate: new Date("2026-12-12T18:00:00+01:00"),
      location: "Casa de Guille",
      roundsPerFight: 4,
      restSeconds: 45,
      roundDurationSeconds: 120,
      rulesText:
        "4 asaltos por combate · 45 segundos de descanso entre asaltos · Guantes de 16oz, bucal y casco reglamentario · Árbitro oficial en ring y 2 jueces puntuando sistema 10-Point Must.",
      announcementBanner:
        "🔥 CARTELERA OFICIAL CONFIRMADA · Sábado 12 Dic 18:00 en Casa de Guille · ¡Regístrate gratis y apuesta tus 1.000 V-Coins!",
      allowFighterSelfBet: false,
      initialVCoins: 1000,
    },
  });

  // 2. Perfiles de los 10 Peleadores Oficiales
  const fightersData = [
    // Combate 1: Nico vs Tomi
    {
      slug: "nico",
      name: "Nico",
      nickname: "El Relámpago",
      photoUrl: "/fighters/nico.svg",
      weightKg: 67.5,
      heightCm: 176,
      reachCm: 179,
      age: 16,
      stance: "Diestro",
      style: "Velocidad y Contraataque",
      cornerCoach: "Esquina Norte · Team Rayo",
      quote: "Cuando suene la campana del primer asalto ya habré conectado tres jabs.",
    },
    {
      slug: "tomi",
      name: "Tomi",
      nickname: "El Tanque",
      photoUrl: "/fighters/tomi.svg",
      weightKg: 69.0,
      heightCm: 174,
      reachCm: 175,
      age: 16,
      stance: "Diestro",
      style: "Presión Constante",
      cornerCoach: "Esquina Sur · Team Acero",
      quote: "En el jardín de Guille no hay dónde esconderse. Voy hacia delante los 4 rounds.",
    },
    // Combate 2: Xavi vs Piccino
    {
      slug: "xavi",
      name: "Xavi",
      nickname: "El Cirujano",
      photoUrl: "/fighters/xavi.svg",
      weightKg: 65.5,
      heightCm: 178,
      reachCm: 181,
      age: 16,
      stance: "Zurdo",
      style: "Técnico de Larga Distancia",
      cornerCoach: "Rincón Táctico · Coach Dani",
      quote: "Precisión quirúrgica. Cada golpe lleva nombre, apellido y recibo.",
    },
    {
      slug: "piccino",
      name: "Piccino",
      nickname: "La Tormenta",
      photoUrl: "/fighters/piccino.svg",
      weightKg: 66.0,
      heightCm: 173,
      reachCm: 174,
      age: 16,
      stance: "Diestro",
      style: "Fajador Explosivo",
      cornerCoach: "Rincón Azzurro · Team Furia",
      quote: "Mucha técnica hasta que entra la primera derecha volada.",
    },
    // Combate 3: Leo vs Michelle
    {
      slug: "leo",
      name: "Leo",
      nickname: "El León",
      photoUrl: "/fighters/leo.svg",
      weightKg: 64.0,
      heightCm: 175,
      reachCm: 177,
      age: 16,
      stance: "Diestro",
      style: "Boxeo Clásico",
      cornerCoach: "Esquina Dorada · Team Rugido",
      quote: "Sangre fría, guardia alta y cardio para diez asaltos si hace falta.",
    },
    {
      slug: "michelle",
      name: "Michelle",
      nickname: "La Víbora",
      photoUrl: "/fighters/michelle.svg",
      weightKg: 62.5,
      heightCm: 171,
      reachCm: 173,
      age: 16,
      stance: "Ambidiestra",
      style: "Esquiva y Volumen",
      cornerCoach: "Esquina Veneno · Team Cobra",
      quote: "Rápida de pies, letal al contragolpe. Vais a perder vuestras V-Coins si dudáis.",
    },
    // Combate 4: Josema vs Salva
    {
      slug: "josema",
      name: "Josema",
      nickname: "El Martillo",
      photoUrl: "/fighters/josema.svg",
      weightKg: 73.0,
      heightCm: 180,
      reachCm: 183,
      age: 16,
      stance: "Diestro",
      style: "Pegador Pesado",
      cornerCoach: "Rincón Forja · Team Yunque",
      quote: "No vengo a puntuar para los jueces, vengo a que tiemble Casa de Guille.",
    },
    {
      slug: "salva",
      name: "Salva",
      nickname: "El Muro",
      photoUrl: "/fighters/salva.svg",
      weightKg: 72.5,
      heightCm: 179,
      reachCm: 180,
      age: 16,
      stance: "Zurdo",
      style: "Guardia Hermética y Gancho",
      cornerCoach: "Rincón Titán · Team Roca",
      quote: "Que tire todo lo que quiera; en el tercer asalto empieza mi fiesta.",
    },
    // Combate 5 (Main Event): Loren vs Boro
    {
      slug: "loren",
      name: "Loren",
      nickname: "El Elegido",
      photoUrl: "/fighters/loren.svg",
      weightKg: 71.0,
      heightCm: 181,
      reachCm: 185,
      age: 16,
      stance: "Diestro",
      style: "Todoterreno Estelar",
      cornerCoach: "Esquina Imperial · Main Event",
      quote: "El Main Event tiene dueño desde que se anunció el cartel. Cinturón para casa.",
    },
    {
      slug: "boro",
      name: "Boro",
      nickname: "El Jefe Final",
      photoUrl: "/fighters/boro.svg",
      weightKg: 71.5,
      heightCm: 180,
      reachCm: 184,
      age: 16,
      stance: "Diestro",
      style: "Agresividad Total",
      cornerCoach: "Esquina Caos · Main Event",
      quote: "Las luces grandes son para los grandes. En el estelar no hay amigos en el ring.",
    },
  ];

  const fightersBySlug: Record<string, { id: string; name: string; slug: string }> = {};
  for (const data of fightersData) {
    const created = await prisma.fighter.create({ data });
    fightersBySlug[data.slug] = created;
  }

  // 3. Los 5 Combates Oficiales en orden exacto
  const fightsData = [
    {
      slug: "nico-vs-tomi",
      orderIndex: 1,
      title: "Combate 1 · Apertura de Gala",
      category: "Peso Welter Ligero · 4 Rounds",
      isMainEvent: false,
      redSlug: "nico",
      blueSlug: "tomi",
    },
    {
      slug: "xavi-vs-piccino",
      orderIndex: 2,
      title: "Combate 2 · Duelo de Estilos",
      category: "Peso Pluma Amateur · 4 Rounds",
      isMainEvent: false,
      redSlug: "xavi",
      blueSlug: "piccino",
    },
    {
      slug: "leo-vs-michelle",
      orderIndex: 3,
      title: "Combate 3 · Choque Eléctrico",
      category: "Peso Ligero Especial · 4 Rounds",
      isMainEvent: false,
      redSlug: "leo",
      blueSlug: "michelle",
    },
    {
      slug: "josema-vs-salva",
      orderIndex: 4,
      title: "Combate 4 · Co-Main Event",
      category: "Peso Medio Pesado · 4 Rounds",
      isMainEvent: false,
      redSlug: "josema",
      blueSlug: "salva",
    },
    {
      slug: "loren-vs-boro",
      orderIndex: 5,
      title: "Combate 5 · MAIN EVENT ESTELAR",
      category: "Campeonato La Veladita I · 4 Rounds",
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

  // 4. Hashes de contraseñas
  const adminHash = await bcrypt.hash("veladita2026", 10);
  const judgeHash = await bcrypt.hash("juez2026", 10);
  const fighterHash = await bcrypt.hash("boxeo2026", 10);
  const userHash = await bcrypt.hash("amigos2026", 10);

  // Cuenta ADMIN
  await prisma.user.create({
    data: {
      username: "admin",
      displayName: "Organizador Oficial",
      passwordHash: adminHash,
      role: "ADMIN",
      isVip: true,
      balance: 5000,
    },
  });

  // 2 Cuentas JUDGE
  const juez1 = await prisma.user.create({
    data: {
      username: "juez1",
      displayName: "Juez Álex (Mesa 1)",
      passwordHash: judgeHash,
      role: "JUDGE",
      balance: 1000,
    },
  });

  await prisma.user.create({
    data: {
      username: "juez2",
      displayName: "Juez Dani (Mesa 2)",
      passwordHash: judgeHash,
      role: "JUDGE",
      balance: 1000,
    },
  });

  // 10 Cuentas FIGHTER vinculadas a su perfil
  const fighterUsersBySlug: Record<string, { id: string; balance: number }> = {};
  for (const data of fightersData) {
    const fighterRecord = fightersBySlug[data.slug];
    const u = await prisma.user.create({
      data: {
        username: data.slug,
        displayName: data.name,
        passwordHash: fighterHash,
        role: "FIGHTER",
        fighterId: fighterRecord.id,
        balance: 1000,
      },
    });
    fighterUsersBySlug[data.slug] = u;
  }

  // 3 Cuentas USER normales (espectadores/amigos)
  const guille = await prisma.user.create({
    data: {
      username: "guille",
      displayName: "Guille (Anfitrión)",
      passwordHash: userHash,
      role: "USER",
      isVip: true,
      balance: 1000,
    },
  });

  const marcos = await prisma.user.create({
    data: {
      username: "marcos",
      displayName: "Marcos",
      passwordHash: userHash,
      role: "USER",
      balance: 1000,
    },
  });

  const lucia = await prisma.user.create({
    data: {
      username: "lucia",
      displayName: "Lucía",
      passwordHash: userHash,
      role: "USER",
      balance: 1000,
    },
  });

  // 5. Apuestas públicas iniciales (simuladas en orden cronológico real calculando cuotas Parimutuel)
  const seedBets: Array<{
    userId: string;
    fightSlug: string;
    corner: FightOutcome;
    amount: number;
    methodPick?: BetMethodPick;
    message?: string;
    minutesAgo: number;
  }> = [
    {
      userId: guille.id,
      fightSlug: "loren-vs-boro",
      corner: "RED",
      amount: 300,
      methodPick: "DECISION",
      message: "En mi casa gana Loren a los puntos, primer aviso 🔥",
      minutesAgo: 95,
    },
    {
      userId: marcos.id,
      fightSlug: "loren-vs-boro",
      corner: "BLUE",
      amount: 250,
      methodPick: "KO_TKO",
      message: "Boro viene entrenando durísimo, sorpresa en el Main Event",
      minutesAgo: 84,
    },
    {
      userId: lucia.id,
      fightSlug: "loren-vs-boro",
      corner: "RED",
      amount: 200,
      message: "Team Loren siempre ✨",
      minutesAgo: 70,
    },
    {
      userId: marcos.id,
      fightSlug: "nico-vs-tomi",
      corner: "RED",
      amount: 200,
      methodPick: "DECISION",
      message: "Nico tiene demasiado juego de piernas",
      minutesAgo: 62,
    },
    {
      userId: lucia.id,
      fightSlug: "nico-vs-tomi",
      corner: "BLUE",
      amount: 150,
      methodPick: "KO_TKO",
      message: "El Tanque Tomi no perdona en corto 💥",
      minutesAgo: 55,
    },
    {
      userId: fighterUsersBySlug["boro"].id,
      fightSlug: "nico-vs-tomi",
      corner: "RED",
      amount: 250,
      message: "Mis V-Coins van con el Relámpago Nico",
      minutesAgo: 48,
    },
    {
      userId: guille.id,
      fightSlug: "xavi-vs-piccino",
      corner: "BLUE",
      amount: 200,
      methodPick: "KO_TKO",
      message: "Piccino sale como un tren desde el segundo 1",
      minutesAgo: 40,
    },
    {
      userId: lucia.id,
      fightSlug: "xavi-vs-piccino",
      corner: "RED",
      amount: 250,
      methodPick: "DECISION",
      message: "La zurda de Xavi manda",
      minutesAgo: 33,
    },
    {
      userId: marcos.id,
      fightSlug: "leo-vs-michelle",
      corner: "BLUE",
      amount: 250,
      methodPick: "DECISION",
      message: "Michelle va a dar espectáculo de esquivas 🐍",
      minutesAgo: 26,
    },
    {
      userId: guille.id,
      fightSlug: "leo-vs-michelle",
      corner: "RED",
      amount: 150,
      message: "Combatazo igualadísimo, voy con Leo",
      minutesAgo: 19,
    },
    {
      userId: fighterUsersBySlug["loren"].id,
      fightSlug: "josema-vs-salva",
      corner: "RED",
      amount: 300,
      methodPick: "KO_TKO",
      message: "El Martillo Josema pega como un camión",
      minutesAgo: 14,
    },
    {
      userId: lucia.id,
      fightSlug: "josema-vs-salva",
      corner: "BLUE",
      amount: 200,
      methodPick: "DECISION",
      message: "Salva aguanta todo y remonta en los rounds 3 y 4",
      minutesAgo: 7,
    },
  ];

  // Track pools in-memory to compute authentic oddsAtPlacement and deduct balances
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

    const pickedFighterId =
      b.corner === "RED" ? fight.redFighterId : fight.blueFighterId;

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
          pickedFighterId,
          amount: b.amount,
          methodPick: b.methodPick ?? null,
          oddsAtPlacement: oddsSnapshot,
          message: b.message ?? null,
          createdAt: new Date(Date.now() - b.minutesAgo * 60 * 1000),
        },
      }),
    ]);

    currentPools.red = nextRed;
    currentPools.blue = nextBlue;
  }

  // Borrador inicial de tarjeta en Juez 1 para que al entrar a /panel-juez vea el sistema listo
  await prisma.judgeScorecard.create({
    data: {
      fightId: fightsBySlug["nico-vs-tomi"].id,
      judgeId: juez1.id,
      r1Red: 10,
      r1Blue: 9,
      r2Red: 9,
      r2Blue: 10,
      r3Red: 10,
      r3Blue: 9,
      r4Red: 10,
      r4Blue: 9,
      totalRed: 39,
      totalBlue: 37,
      winnerPick: "RED",
      methodPick: "DECISION_DIVIDIDA",
      verdictText:
        "Tarjeta preparada en borrador para la noche del evento. Lista para puntuar asalto a asalto desde el móvil.",
      bestMoment: "Pendiente del campanazo inicial",
      isPublished: false,
    },
  });

  console.log("✅ Seed completado con éxito:");
  console.log("   - 5 combates oficiales creados (Nico vs Tomi ... Loren vs Boro)");
  console.log("   - 10 perfiles de peleadores + cuentas FIGHTER vinculadas");
  console.log("   - 1 ADMIN (admin / veladita2026), 2 JUDGE (juez1, juez2 / juez2026)");
  console.log("   - 3 espectadores VIP/USER (guille, marcos, lucia / amigos2026) con 12 apuestas activas");
}

main()
  .catch((e) => {
    console.error("❌ Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
