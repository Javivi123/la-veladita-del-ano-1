import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { JudgeCabinetClient } from "@/components/judge/JudgeCabinetClient";

export const dynamic = "force-dynamic";

export default async function PanelJuezPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/panel-juez");
  }
  if (user.role !== "JUDGE") {
    redirect("/");
  }

  const fightsRaw = await prisma.fight.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      redFighter: { select: { id: true, name: true, nickname: true } },
      blueFighter: { select: { id: true, name: true, nickname: true } },
      scorecards: {
        where: { judgeId: user.id },
        take: 1,
      },
    },
  });

  const fights = fightsRaw.map((f) => ({
    id: f.id,
    slug: f.slug,
    orderIndex: f.orderIndex,
    title: f.title,
    status: f.status,
    redFighter: f.redFighter,
    blueFighter: f.blueFighter,
    existingCard: f.scorecards[0]
      ? {
          r1Red: f.scorecards[0].r1Red,
          r1Blue: f.scorecards[0].r1Blue,
          r2Red: f.scorecards[0].r2Red,
          r2Blue: f.scorecards[0].r2Blue,
          r3Red: f.scorecards[0].r3Red,
          r3Blue: f.scorecards[0].r3Blue,
          r4Red: f.scorecards[0].r4Red,
          r4Blue: f.scorecards[0].r4Blue,
          winnerPick: f.scorecards[0].winnerPick,
          methodPick: f.scorecards[0].methodPick,
          verdictText: f.scorecards[0].verdictText,
          bestMoment: f.scorecards[0].bestMoment,
          isPublished: f.scorecards[0].isPublished,
        }
      : null,
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
          {user.displayName}
        </span>
        <h1 className="font-display mt-0.5 text-3xl tracking-wide text-white sm:text-4xl">
          PUNTUACIÓN DE JUECES
        </h1>
      </div>

      <JudgeCabinetClient fights={fights} />
    </div>
  );
}
