import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Flame,
  HeartHandshake,
  MessageSquareQuote,
  Scale,
  Skull,
  Swords,
  Trophy,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeFightStatsFromBets } from "@/lib/queries";
import { FighterLockerForm } from "@/components/fighter/FighterLockerForm";
import { RoleBadge } from "@/components/ui/RoleBadge";
import {
  formatBetMethodPick,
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
              username: true,
              displayName: true,
              role: true,
              isVip: true,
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
  const rivalOdds = stats
    ? myCorner === "RED"
      ? stats.blueOdds
      : stats.redOdds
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

  // Lista de Leales (apostaron a mi favor) vs Lista de Enemigos (apostaron en mi contra)
  const loyalBets = fight
    ? fight.bets.filter((b) => b.pickedCorner === myCorner)
    : [];
  const enemyBets = fight
    ? fight.bets.filter(
        (b) => b.pickedCorner !== myCorner && b.pickedCorner !== "DRAW"
      )
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header Vestuario */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-rose-400">
            <Swords className="h-3.5 w-3.5" />
            VESTUARIO EXCLUSIVO DE PELEADOR
          </span>
          <h1 className="font-display mt-1 text-5xl tracking-wide text-white sm:text-6xl">
            MI RINCÓN · {fighter.name.toUpperCase()}
          </h1>
          <p className="text-sm text-zinc-400">
            &ldquo;{fighter.nickname}&rdquo; ·{" "}
            {fight
              ? `${fight.title} vs ${rival?.name}`
              : "Esperando asignación de combate"}
          </p>
        </div>

        {fight && (
          <Link
            href={`/combates/${fight.slug}`}
            className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10"
          >
            Ver Cartel Público vs {rival?.name} →
          </Link>
        )}
      </div>

      {/* TERMÓMETRO DE APOYO EN TIEMPO REAL */}
      {fight && stats && rival && (
        <section className="velada-card-gold mb-8 rounded-3xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-3xl text-white">
                TERMÓMETRO DE CONFIANZA DEL PÚBLICO
              </h2>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 font-mono font-bold text-emerald-300">
                Tu cuota: {formatOdds(myOdds)}
              </span>
              <span className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1 font-mono text-zinc-300">
                Cuota {rival.name}: {formatOdds(rivalOdds)}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm font-extrabold">
              <span className="text-emerald-400">
                🟢 A TU FAVOR: {mySupportPercent}% ({formatVCoins(myPool)} VC)
              </span>
              <span className="text-rose-400">
                ({formatVCoins(rivalPool)} VC) {rivalSupportPercent}% :EN TU CONTRA 🔴
              </span>
            </div>

            <div className="flex h-4 w-full overflow-hidden rounded-full bg-zinc-900 p-0.5">
              <div
                style={{ width: `${mySupportPercent}%` }}
                className="h-full rounded-l-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              />
              <div
                style={{ width: `${rivalSupportPercent}%` }}
                className="h-full rounded-r-full bg-gradient-to-l from-rose-600 to-orange-500 transition-all duration-500"
              />
            </div>
          </div>

          {/* LISTA DE LEALES VS LISTA DE ENEMIGOS */}
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Lista de Leales */}
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-emerald-400" />
                  <div>
                    <h3 className="font-display text-2xl text-white">
                      LISTA DE LEALES ({loyalBets.length})
                    </h3>
                    <p className="text-[11px] text-emerald-300/80">
                      Amigos que han puesto sus V-Coins por tu victoria
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-black text-emerald-400">
                  {formatVCoins(myPool)} VC
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {loyalBets.length === 0 ? (
                  <p className="py-5 text-center text-xs text-zinc-400">
                    Todavía nadie ha apostado a tu favor. ¡Comparte el enlace por WhatsApp!
                  </p>
                ) : (
                  loyalBets.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-xl border border-white/[0.06] bg-black/40 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">
                            {b.user.displayName}
                          </span>
                          <RoleBadge role={b.user.role} isVip={b.user.isVip} />
                        </div>
                        <span className="font-mono text-xs font-extrabold text-emerald-300">
                          +{formatVCoins(b.amount)} VC
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                        <span>
                          {b.methodPick
                            ? `Confía en tu victoria ${formatBetMethodPick(b.methodPick)}`
                            : "Confía en tu victoria"}
                        </span>
                        <span>{timeAgoEs(b.createdAt)}</span>
                      </div>
                      {b.message && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs italic text-emerald-200/90">
                          <MessageSquareQuote className="h-3 w-3 shrink-0" />
                          &ldquo;{b.message}&rdquo;
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Lista de Enemigos */}
            <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-4">
              <div className="flex items-center justify-between border-b border-rose-500/20 pb-3">
                <div className="flex items-center gap-2">
                  <Skull className="h-5 w-5 text-rose-400" />
                  <div>
                    <h3 className="font-display text-2xl text-white">
                      LISTA DE ENEMIGOS ({enemyBets.length})
                    </h3>
                    <p className="text-[11px] text-rose-300/80">
                      Apostaron EN TU CONTRA (a favor de {rival.name})
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-black text-rose-400">
                  {formatVCoins(rivalPool)} VC
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {enemyBets.length === 0 ? (
                  <p className="py-5 text-center text-xs text-zinc-400">
                    ¡Nadie se ha atrevido a apostar en tu contra todavía!
                  </p>
                ) : (
                  enemyBets.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-xl border border-rose-500/20 bg-black/45 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">
                            {b.user.displayName}
                          </span>
                          <RoleBadge role={b.user.role} isVip={b.user.isVip} />
                        </div>
                        <span className="font-mono text-xs font-extrabold text-rose-400">
                          {formatVCoins(b.amount)} VC contra ti
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                        <span>
                          Apostó por {rival.name}{" "}
                          {b.methodPick ? formatBetMethodPick(b.methodPick) : ""}
                        </span>
                        <span>{timeAgoEs(b.createdAt)}</span>
                      </div>
                      {b.message && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs italic text-rose-200/90">
                          <MessageSquareQuote className="h-3 w-3 shrink-0" />
                          &ldquo;{b.message}&rdquo;
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* VEREDICTO Y TARJETAS DE JUECES CUANDO FINALIZA */}
      {fight && fight.status === "FINALIZADO" && (
        <section className="velada-card mb-8 rounded-3xl p-6">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-3xl text-white">
              VEREDICTO OFICIAL Y TARJETAS DE TU COMBATE
            </h2>
          </div>

          <p className="mt-3 text-sm font-bold text-amber-300">
            Resultado Oficial:{" "}
            {fight.winnerCorner === myCorner
              ? "¡VICTORIA OFICIAL TUYA! 🏆"
              : fight.winnerCorner === "DRAW"
              ? "Combate declarado Empate Oficial"
              : `Victoria para ${rival?.name}`}{" "}
            ({formatFinishMethod(fight.winMethod)})
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {fight.scorecards.map((card) => (
              <div
                key={card.id}
                className="rounded-2xl border border-white/10 bg-black/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Scale className="h-3.5 w-3.5 text-sky-400" />
                    {card.judge.displayName}
                  </span>
                  <span className="font-mono text-xs font-black text-amber-300">
                    {fight.redFighter.name} {card.totalRed} - {card.totalBlue}{" "}
                    {fight.blueFighter.name}
                  </span>
                </div>
                <p className="mt-2 font-mono text-[11px] text-zinc-400">
                  R1 ({card.r1Red}-{card.r1Blue}) · R2 ({card.r2Red}-{card.r2Blue}) · R3 (
                  {card.r3Red}-{card.r3Blue}) · R4 ({card.r4Red}-{card.r4Blue})
                </p>
                {card.verdictText && (
                  <p className="mt-2 text-xs italic text-zinc-300">
                    &ldquo;{card.verdictText}&rdquo;
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FORMULARIO DE EDICIÓN DE FICHA PERSONAL */}
      <FighterLockerForm fighter={fighter} corner={myCorner} />
    </div>
  );
}
