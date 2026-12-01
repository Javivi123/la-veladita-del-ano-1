import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateEventConfig } from "@/lib/queries";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }
  if (user.role !== "ADMIN") {
    redirect("/");
  }

  const [config, fightsRaw, fighters, users] = await Promise.all([
    getOrCreateEventConfig(),
    prisma.fight.findMany({
      orderBy: { orderIndex: "asc" },
      include: {
        redFighter: { select: { id: true, name: true, nickname: true } },
        blueFighter: { select: { id: true, name: true, nickname: true } },
        bets: { select: { amount: true } },
        scorecards: {
          include: {
            judge: { select: { displayName: true } },
          },
        },
      },
    }),
    prisma.fighter.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { username: "asc" }],
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        isVip: true,
        balance: true,
        fighterId: true,
      },
    }),
  ]);

  const fights = fightsRaw.map((f) => ({
    id: f.id,
    slug: f.slug,
    orderIndex: f.orderIndex,
    title: f.title,
    category: f.category,
    isMainEvent: f.isMainEvent,
    status: f.status,
    isSettled: f.isSettled,
    winnerCorner: f.winnerCorner,
    winMethod: f.winMethod,
    officialSummary: f.officialSummary,
    redFighter: f.redFighter,
    blueFighter: f.blueFighter,
    totalPool: f.bets.reduce((acc, b) => acc + b.amount, 0),
    betsCount: f.bets.length,
    scorecards: f.scorecards,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-400">
          <ShieldAlert className="h-3.5 w-3.5" />
          ORGANIZACIÓN OFICIAL · ACCESO TOTAL
        </span>
        <h1 className="font-display mt-1 text-5xl tracking-wide text-white sm:text-6xl">
          CENTRO DE CONTROL DEL EVENTO
        </h1>
        <p className="text-sm text-zinc-400">
          Controla los estados de cada combate en directo, liquida las V-Coins con protección atómica, gestiona usuarios y edita la cartelera sin tocar código.
        </p>
      </div>

      <AdminDashboardClient
        fights={fights}
        fighters={fighters}
        users={users}
        config={{
          eventName: config.eventName,
          subtitle: config.subtitle,
          eventDateIso: config.eventDate.toISOString(),
          location: config.location,
          roundsPerFight: config.roundsPerFight,
          restSeconds: config.restSeconds,
          roundDurationSeconds: config.roundDurationSeconds,
          rulesText: config.rulesText,
          announcementBanner: config.announcementBanner,
          streamUrl: config.streamUrl ?? "",
          allowFighterSelfBet: config.allowFighterSelfBet,
          initialVCoins: config.initialVCoins,
        }}
      />
    </div>
  );
}
