import { redirect } from "next/navigation";
import { Scale } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateEventConfig } from "@/lib/queries";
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

  const [config, fightsRaw] = await Promise.all([
    getOrCreateEventConfig(),
    prisma.fight.findMany({
      orderBy: { orderIndex: "asc" },
      include: {
        redFighter: { select: { id: true, name: true, nickname: true } },
        blueFighter: { select: { id: true, name: true, nickname: true } },
        scorecards: {
          where: { judgeId: user.id },
          take: 1,
        },
      },
    }),
  ]);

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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-sky-400">
          <Scale className="h-3.5 w-3.5" />
          MESA TÉCNICA RINGSIDE · {user.displayName.toUpperCase()}
        </span>
        <h1 className="font-display mt-1 text-5xl tracking-wide text-white sm:text-6xl">
          CABINA OFICIAL DE JUECES
        </h1>
        <p className="text-sm text-zinc-400">
          Puntúa asalto a asalto en directo con un toque. Tus tarjetas publicadas se mostrarán a todos los espectadores en cuanto el Admin oficialice el combate.
        </p>
      </div>

      <JudgeCabinetClient
        fights={fights}
        roundDurationSeconds={config.roundDurationSeconds}
        restSeconds={config.restSeconds}
      />
    </div>
  );
}
