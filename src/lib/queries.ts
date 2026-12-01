import { prisma } from "@/lib/prisma";
import { calculateFightOdds, type FightOddsSummary } from "@/lib/odds";

export async function getOrCreateEventConfig() {
  let config = await prisma.eventConfig.findUnique({
    where: { id: "singleton" },
  });

  if (!config) {
    config = await prisma.eventConfig.create({
      data: {
        id: "singleton",
        eventName: "La Veladita del Año I",
        subtitle: "Cartelera Oficial · 5 Combates a 4 Asaltos",
        eventDate: new Date("2026-12-12T18:00:00+01:00"),
        location: "Casa de Guille",
        roundsPerFight: 4,
        restSeconds: 45,
        roundDurationSeconds: 120,
        initialVCoins: 100,
      },
    });
  }

  return config;
}

export function computeFightStatsFromBets(
  bets: Array<{
    pickedCorner: "RED" | "BLUE" | "DRAW";
    amount: number;
    userId: string;
  }>
): FightOddsSummary & {
  redBettorsCount: number;
  blueBettorsCount: number;
  totalBetsCount: number;
} {
  let redPool = 0;
  let bluePool = 0;
  const redUsers = new Set<string>();
  const blueUsers = new Set<string>();

  for (const bet of bets) {
    if (bet.pickedCorner === "RED") {
      redPool += bet.amount;
      redUsers.add(bet.userId);
    } else if (bet.pickedCorner === "BLUE") {
      bluePool += bet.amount;
      blueUsers.add(bet.userId);
    }
  }

  const odds = calculateFightOdds(redPool, bluePool);
  return {
    ...odds,
    redBettorsCount: redUsers.size,
    blueBettorsCount: blueUsers.size,
    totalBetsCount: bets.length,
  };
}

export async function getAllFightsWithOdds() {
  const fights = await prisma.fight.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      redFighter: true,
      blueFighter: true,
      winner: true,
      bets: {
        select: {
          id: true,
          userId: true,
          pickedCorner: true,
          pickedFighterId: true,
          amount: true,
          methodPick: true,
          oddsAtPlacement: true,
          status: true,
          payout: true,
          createdAt: true,
        },
      },
      scorecards: {
        where: { isPublished: true },
        include: {
          judge: {
            select: { id: true, username: true, displayName: true, role: true },
          },
        },
      },
    },
  });

  return fights.map((fight) => {
    const stats = computeFightStatsFromBets(fight.bets);
    return {
      ...fight,
      stats,
    };
  });
}

export async function getFightDetailBySlug(slug: string) {
  const fight = await prisma.fight.findUnique({
    where: { slug },
    include: {
      redFighter: true,
      blueFighter: true,
      winner: true,
      bets: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              role: true,
              isVip: true,
            },
          },
          pickedFighter: {
            select: { id: true, name: true, slug: true },
          },
        },
      },
      scorecards: {
        where: { isPublished: true },
        orderBy: { createdAt: "asc" },
        include: {
          judge: {
            select: {
              id: true,
              username: true,
              displayName: true,
              role: true,
            },
          },
        },
      },
    },
  });

  if (!fight) return null;

  const stats = computeFightStatsFromBets(fight.bets);
  return {
    ...fight,
    stats,
  };
}

export async function getPublicBetsFeed(options?: {
  limit?: number;
  fightId?: string;
}) {
  const { limit = 50, fightId } = options ?? {};

  return prisma.bet.findMany({
    where: fightId && fightId !== "ALL" ? { fightId } : undefined,
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      user: {
        select: {
          id: true,
          username: true,
          displayName: true,
          role: true,
          isVip: true,
        },
      },
      pickedFighter: {
        select: {
          id: true,
          name: true,
          nickname: true,
          slug: true,
        },
      },
      fight: {
        select: {
          id: true,
          slug: true,
          title: true,
          orderIndex: true,
          status: true,
          redFighter: { select: { name: true } },
          blueFighter: { select: { name: true } },
        },
      },
    },
  });
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  displayName: string;
  role: string;
  isVip: boolean;
  fighterSlug: string | null;
  balance: number;
  activeStaked: number;
  netWorth: number;
  netProfit: number;
  totalBets: number;
  settledBets: number;
  wonBets: number;
  lostBets: number;
  winRate: number;
  biggestWin: number;
  currentStreak: number;
}

export async function getLeaderboard(initialVCoins = 100): Promise<LeaderboardEntry[]> {
  const users = await prisma.user.findMany({
    where: {
      role: { not: "ADMIN" },
    },
    include: {
      fighter: { select: { slug: true } },
      bets: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const entries: LeaderboardEntry[] = users.map((u) => {
    let activeStaked = 0;
    let wonBets = 0;
    let lostBets = 0;
    let biggestWin = 0;
    let currentStreak = 0;

    for (const bet of u.bets) {
      if (bet.status === "PENDIENTE") {
        activeStaked += bet.amount;
      } else if (bet.status === "GANADA") {
        wonBets += 1;
        const profit = Math.max(0, (bet.payout ?? 0) - bet.amount);
        if (profit > biggestWin) biggestWin = profit;
        currentStreak = currentStreak >= 0 ? currentStreak + 1 : 1;
      } else if (bet.status === "PERDIDA") {
        lostBets += 1;
        currentStreak = currentStreak <= 0 ? currentStreak - 1 : -1;
      }
    }

    const settledBets = wonBets + lostBets;
    const winRate = settledBets > 0 ? Math.round((wonBets / settledBets) * 100) : 0;
    const netWorth = u.balance + activeStaked;
    const netProfit = netWorth - initialVCoins;

    return {
      userId: u.id,
      username: u.username,
      displayName: u.displayName,
      role: u.role,
      isVip: u.isVip,
      fighterSlug: u.fighter?.slug ?? null,
      balance: u.balance,
      activeStaked,
      netWorth,
      netProfit,
      totalBets: u.bets.length,
      settledBets,
      wonBets,
      lostBets,
      winRate,
      biggestWin,
      currentStreak,
    };
  });

  entries.sort((a, b) => {
    if (b.netWorth !== a.netWorth) return b.netWorth - a.netWorth;
    if (b.wonBets !== a.wonBets) return b.wonBets - a.wonBets;
    return b.totalBets - a.totalBets;
  });

  return entries;
}

export async function getGlobalEventAnalytics() {
  const fights = await getAllFightsWithOdds();

  let totalVCoinsInPlay = 0;
  let totalBetsCount = 0;
  let hottestFight: (typeof fights)[number] | null = null;

  const fighterSupportMap = new Map<
    string,
    {
      id: string;
      name: string;
      nickname: string;
      photoUrl: string;
      slug: string;
      fightSlug: string;
      vcoins: number;
      bettors: number;
    }
  >();

  for (const f of fights) {
    totalVCoinsInPlay += f.stats.totalPool;
    totalBetsCount += f.stats.totalBetsCount;

    if (!hottestFight || f.stats.totalPool > hottestFight.stats.totalPool) {
      hottestFight = f;
    }

    fighterSupportMap.set(f.redFighter.id, {
      id: f.redFighter.id,
      name: f.redFighter.name,
      nickname: f.redFighter.nickname,
      photoUrl: f.redFighter.photoUrl,
      slug: f.redFighter.slug,
      fightSlug: f.slug,
      vcoins: f.stats.redPool,
      bettors: f.stats.redBettorsCount,
    });

    fighterSupportMap.set(f.blueFighter.id, {
      id: f.blueFighter.id,
      name: f.blueFighter.name,
      nickname: f.blueFighter.nickname,
      photoUrl: f.blueFighter.photoUrl,
      slug: f.blueFighter.slug,
      fightSlug: f.slug,
      vcoins: f.stats.bluePool,
      bettors: f.stats.blueBettorsCount,
    });
  }

  const fightersRanked = Array.from(fighterSupportMap.values()).sort(
    (a, b) => b.vcoins - a.vcoins || b.bettors - a.bettors
  );

  const peoplesFavorite = fightersRanked[0] ?? null;

  const chartByFight = fights.map((f) => ({
    name: `${f.redFighter.name} vs ${f.blueFighter.name}`,
    shortName: `C${f.orderIndex}`,
    rojaName: f.redFighter.name,
    azulName: f.blueFighter.name,
    esquinaRoja: f.stats.redPool,
    esquinaAzul: f.stats.bluePool,
    total: f.stats.totalPool,
  }));

  const totalUsersCount = await prisma.user.count();

  return {
    fights,
    totalVCoinsInPlay,
    totalBetsCount,
    totalUsersCount,
    hottestFight,
    peoplesFavorite,
    fightersRanked,
    chartByFight,
  };
}
