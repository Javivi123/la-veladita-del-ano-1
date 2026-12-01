import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeFightStatsFromBets } from "@/lib/queries";
import { FighterLockerForm } from "@/components/fighter/FighterLockerForm";
import {
  formatFinishMethod,
  formatOdds,
  formatVCoins,
  timeAgoEs,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PanelPeleadorPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/panel-peleador");
  }
  if (user.role !== "FIGHTER" || !user.fighter) {
    redirect("/");
  }

  const fighter = user.fighter;

  const fight = await prisma.fight.findFirst({
    where: {
      OR: [{ redFighterId: fighter.id }, { blueFighterId: fighter.id }],
    },
    include: {
      redFighter: true,
      blueFighter: true,
      bets: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
            },
          },
        },
      },
      scorecards: {
        where: { isPublished: true },
        include: {
          judge: { select: { displayName: true } },
        },
      },
    },
  });

  const myCorner: "RED" | "BLUE" =
    fight && fight.blueFighterId === fighter.id ? "BLUE" : "RED";

  const rival = fight
    ? myCorner === "RED"
      ? fight.blueFighter
      : fight.redFighter
    : null;

  const stats = fight ? computeFightStatsFromBets(fight.bets) : null;

  const myOdds = stats
    ? myCorner === "RED"
      ? stats.redOdds
      : stats.blueOdds
    : 1.9;
  const mySupportPercent = stats
    ? myCorner === "RED"
      ? stats.redPercent
      : stats.bluePercent
    : 50;
  const rivalSupportPercent = 100 - mySupportPercent;
  const myPool = stats
    ? myCorner === "RED"
      ? stats.redPool
      : stats.bluePool
    : 0;
  const rivalPool = stats
    ? myCorner === "RED"
      ? stats.bluePool
      : stats.redPool
    : 0;

  const loyalBets = fight
    ? fight.bets.filter((b) => b.pickedCorner === myCorner)
    : [];
  const rivalBets = fight
    ? fight.bets.filter(
        (b) => b.pickedCorner !== myCorner && b.pickedCorner !== "DRAW"
      )
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            Área de Peleador
          </span>
          <h1 className="font-display mt-0.5 text-3xl tracking-wide text-white sm:text-4xl">
            MI RINCÓN · {fighter.name.toUpperCase()}
          </h1>
        </div>

        {fight && (
          <Link
            href={`/combates/${fight.slug}`}
            className="rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.08]"
          >
            Ver combate vs {rival?.name} →
          </Link>
        )}
      </div>

      {/* Apoyo y Pronósticos */}
      {fight && stats && rival && (
        <section className="velada-card mb-6 rounded-2xl p-5 sm:rounded-3xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl text-white sm:text-2xl">
              APOYO EN TU COMBATE VS {rival.name.toUpperCase()}
            </h2>
            <span className="font-mono text-xs font-bold text-emerald-400">
              Tu cuota: {formatOdds(myOdds)}
            </span>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-400">
                A tu favor · {mySupportPercent}% ({formatVCoins(myPool)} PTS)
              </span>
              <span className="text-rose-400">
                ({formatVCoins(rivalPool)} PTS) {rivalSupportPercent}% · A favor de {rival.name}
              </span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                style={{ width: `${mySupportPercent}%` }}
                className="h-full bg-emerald-500 transition-all duration-500"
              />
              <div
                style={{ width: `${rivalSupportPercent}%` }}
                className="h-full bg-rose-500 transition-all duration-500"
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/[0.07] bg-black/30 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Apostaron por ti ({loyalBets.length})
              </h3>
              <div className="mt-2.5 divide-y divide-white/[0.05]">
                {loyalBets.length === 0 ? (
                  <p className="py-4 text-xs text-zinc-500">Sin apuestas aún.</p>
                ) : (
                  loyalBets.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <span className="font-medium text-white">
                        {b.user.displayName}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="font-bold text-emerald-400">
                          {formatVCoins(b.amount)} PTS
                        </span>
                        <span className="font-sans text-[11px] text-zinc-500">
                          {timeAgoEs(b.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/30 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Apostaron por {rival.name} ({rivalBets.length})
              </h3>
              <div className="mt-2.5 divide-y divide-white/[0.05]">
                {rivalBets.length === 0 ? (
                  <p className="py-4 text-xs text-zinc-500">Sin apuestas en contra.</p>
                ) : (
                  rivalBets.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <span className="font-medium text-white">
                        {b.user.displayName}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="font-bold text-rose-400">
                          {formatVCoins(b.amount)} PTS
                        </span>
                        <span className="font-sans text-[11px] text-zinc-500">
                          {timeAgoEs(b.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Veredicto cuando finaliza */}
      {fight && fight.status === "FINALIZADO" && (
        <section className="velada-card-gold mb-6 rounded-2xl p-5">
          <h2 className="font-display text-xl text-white sm:text-2xl">
            RESULTADO OFICIAL · {formatFinishMethod(fight.winMethod).toUpperCase()}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {fight.scorecards.map((card) => (
              <div
                key={card.id}
                className="rounded-xl border border-white/10 bg-black/40 p-3.5 text-xs"
              >
                <div className="flex justify-between font-semibold text-white">
                  <span>{card.judge.displayName}</span>
                  <span className="font-mono text-amber-300">
                    {card.totalRed} - {card.totalBlue}
                  </span>
                </div>
                {card.verdictText && (
                  <p className="mt-1.5 text-zinc-300">{card.verdictText}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <FighterLockerForm fighter={fighter} corner={myCorner} />
    </div>
  );
}
