import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Crown, Scale, Trophy } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getFightDetailBySlug,
  getOrCreateEventConfig,
} from "@/lib/queries";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
import { BetSlip } from "@/components/bets/BetSlip";
import { ConfettiOnMount } from "@/components/ui/ConfettiCelebration";
import { LivePulseRefresher } from "@/components/ui/LivePulseRefresher";
import {
  cn,
  formatFightStatus,
  formatFinishMethod,
  formatOdds,
  formatVCoins,
  timeAgoEs,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function FightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [fight, user, config] = await Promise.all([
    getFightDetailBySlug(slug),
    getCurrentUser(),
    getOrCreateEventConfig(),
  ]);

  if (!fight) {
    notFound();
  }

  const statusMeta = formatFightStatus(fight.status);
  const redBets = fight.bets.filter((b) => b.pickedCorner === "RED");
  const blueBets = fight.bets.filter((b) => b.pickedCorner === "BLUE");

  const isFinalized = fight.status === "FINALIZADO";
  const winnerName =
    fight.winnerCorner === "RED"
      ? fight.redFighter.name
      : fight.winnerCorner === "BLUE"
      ? fight.blueFighter.name
      : fight.winnerCorner === "DRAW"
      ? "Empate"
      : null;

  const taleRows = [
    {
      label: "Peso",
      red: `${fight.redFighter.weightKg} kg`,
      blue: `${fight.blueFighter.weightKg} kg`,
    },
    {
      label: "Altura",
      red: `${fight.redFighter.heightCm} cm`,
      blue: `${fight.blueFighter.heightCm} cm`,
    },
    {
      label: "Alcance",
      red: `${fight.redFighter.reachCm} cm`,
      blue: `${fight.blueFighter.reachCm} cm`,
    },
    {
      label: "Guardia",
      red: fight.redFighter.stance,
      blue: fight.blueFighter.stance,
    },
    {
      label: "Estilo",
      red: fight.redFighter.style,
      blue: fight.blueFighter.style,
    },
    {
      label: "Cuota",
      red: formatOdds(fight.stats.redOdds),
      blue: formatOdds(fight.stats.blueOdds),
      highlight: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <LivePulseRefresher intervalMs={10000} />
      <ConfettiOnMount active={isFinalized} />

      {/* Top Bar */}
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Cartelera
        </Link>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
            statusMeta.badgeClass
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
          {statusMeta.label}
        </span>
      </div>

      {/* CARA A CARA */}
      <section
        className={cn(
          "relative overflow-hidden rounded-2xl p-5 sm:rounded-3xl sm:p-8",
          fight.isMainEvent ? "velada-card-gold" : "velada-card"
        )}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-rose-600/12 via-transparent to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-blue-600/12 via-transparent to-transparent" />

        <div className="relative text-center">
          {fight.isMainEvent && (
            <span className="mb-1.5 inline-flex items-center gap-1 rounded bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-zinc-950">
              <Crown className="h-3 w-3" />
              Main Event
            </span>
          )}
          <p className="text-xs font-medium text-zinc-400">
            {fight.title} · {fight.category}
          </p>
        </div>

        <div className="relative mt-4 grid grid-cols-11 items-end gap-2">
          {/* Red */}
          <div className="col-span-5 flex flex-col items-center text-center">
            <div className="relative h-44 w-full max-w-[190px] sm:h-64 sm:max-w-[230px]">
              {isFinalized && fight.winnerCorner === "RED" && (
                <span className="absolute -top-1 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-zinc-950">
                  <Trophy className="h-3 w-3" />
                  Ganador
                </span>
              )}
              <FighterPortrait
                src={fight.redFighter.photoUrl}
                alt={fight.redFighter.name}
                corner="RED"
                className="h-full w-full drop-shadow-[0_12px_28px_rgba(225,29,72,0.3)]"
              />
            </div>
            <h1 className="font-display mt-2 truncate text-3xl leading-none text-white sm:text-5xl">
              {fight.redFighter.name.toUpperCase()}
            </h1>
            <p className="text-xs text-zinc-400">{fight.redFighter.nickname}</p>
          </div>

          {/* VS */}
          <div className="col-span-1 flex flex-col items-center justify-center pb-12 sm:pb-20">
            <span className="font-display text-2xl text-amber-400 sm:text-4xl">
              VS
            </span>
          </div>

          {/* Blue */}
          <div className="col-span-5 flex flex-col items-center text-center">
            <div className="relative h-44 w-full max-w-[190px] sm:h-64 sm:max-w-[230px]">
              {isFinalized && fight.winnerCorner === "BLUE" && (
                <span className="absolute -top-1 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-zinc-950">
                  <Trophy className="h-3 w-3" />
                  Ganador
                </span>
              )}
              <FighterPortrait
                src={fight.blueFighter.photoUrl}
                alt={fight.blueFighter.name}
                corner="BLUE"
                className="h-full w-full drop-shadow-[0_12px_28px_rgba(59,130,246,0.3)]"
              />
            </div>
            <h2 className="font-display mt-2 truncate text-3xl leading-none text-white sm:text-5xl">
              {fight.blueFighter.name.toUpperCase()}
            </h2>
            <p className="text-xs text-zinc-400">{fight.blueFighter.nickname}</p>
          </div>
        </div>

        {/* Support Bar */}
        <div className="relative mt-6 border-t border-white/[0.07] pt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <span className="text-rose-400">
              {fight.stats.redPercent}% ({formatVCoins(fight.stats.redPool)} PTS)
            </span>
            <span className="text-blue-400">
              ({formatVCoins(fight.stats.bluePool)} PTS) {fight.stats.bluePercent}%
            </span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              style={{ width: `${fight.stats.redPercent}%` }}
              className="h-full bg-rose-500 transition-all duration-500"
            />
            <div
              style={{ width: `${fight.stats.bluePercent}%` }}
              className="h-full bg-blue-500 transition-all duration-500"
            />
          </div>
        </div>
      </section>

      {/* VEREDICTO Y TARJETAS DE JUECES (CUANDO FINALIZA) */}
      {isFinalized && (
        <section id="jueces" className="mt-6 velada-card-gold rounded-2xl p-5 sm:rounded-3xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3.5">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-2xl text-white sm:text-3xl">
                {fight.winnerCorner === "DRAW"
                  ? "EMPATE OFICIAL"
                  : `VICTORIA: ${winnerName?.toUpperCase()} · ${formatFinishMethod(
                      fight.winMethod
                    ).toUpperCase()}`}
              </h2>
            </div>
          </div>

          {fight.scorecards.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {fight.scorecards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-xl border border-white/10 bg-black/40 p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-white">
                      <Scale className="h-3.5 w-3.5 text-sky-400" />
                      {card.judge.displayName}
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {card.totalRed} - {card.totalBlue}
                    </span>
                  </div>

                  <table className="mt-3 w-full text-center font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] text-zinc-500">
                        <th className="py-1 text-left font-sans">Peleador</th>
                        <th>R1</th>
                        <th>R2</th>
                        <th>R3</th>
                        <th>R4</th>
                        <th className="text-amber-400">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="text-rose-300">
                        <td className="py-1.5 text-left font-sans font-semibold">
                          {fight.redFighter.name}
                        </td>
                        <td>{card.r1Red}</td>
                        <td>{card.r2Red}</td>
                        <td>{card.r3Red}</td>
                        <td>{card.r4Red}</td>
                        <td className="font-bold text-white">{card.totalRed}</td>
                      </tr>
                      <tr className="text-blue-300">
                        <td className="py-1.5 text-left font-sans font-semibold">
                          {fight.blueFighter.name}
                        </td>
                        <td>{card.r1Blue}</td>
                        <td>{card.r2Blue}</td>
                        <td>{card.r3Blue}</td>
                        <td>{card.r4Blue}</td>
                        <td className="font-bold text-white">{card.totalBlue}</td>
                      </tr>
                    </tbody>
                  </table>

                  {card.verdictText && (
                    <p className="mt-2.5 border-t border-white/[0.06] pt-2 text-xs text-zinc-300">
                      {card.verdictText}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TALE OF THE TAPE + CUPÓN */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="velada-card rounded-2xl p-5 sm:rounded-3xl sm:p-6 lg:col-span-7">
          <h3 className="font-display border-b border-white/[0.07] pb-3 text-xl tracking-wide text-white sm:text-2xl">
            TALE OF THE TAPE
          </h3>

          <div className="mt-2 divide-y divide-white/[0.05]">
            {taleRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 items-center py-2.5 text-xs sm:text-sm"
              >
                <span
                  className={cn(
                    "font-semibold",
                    row.highlight
                      ? "font-mono text-emerald-400"
                      : "text-zinc-200"
                  )}
                >
                  {row.red}
                </span>
                <span className="text-center text-[11px] uppercase tracking-wider text-zinc-500">
                  {row.label}
                </span>
                <span
                  className={cn(
                    "text-right font-semibold",
                    row.highlight
                      ? "font-mono text-emerald-400"
                      : "text-zinc-200"
                  )}
                >
                  {row.blue}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <BetSlip
            fight={fight}
            userBalance={user?.balance ?? null}
            userFighterId={user?.fighterId ?? null}
            allowFighterSelfBet={config.allowFighterSelfBet}
          />
        </div>
      </section>

      {/* APOYOS POR ESQUINA */}
      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="velada-card rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <h3 className="font-display text-xl text-white">
              ESQUINA ROJA · {fight.redFighter.name.toUpperCase()} ({redBets.length})
            </h3>
            <span className="font-mono text-xs font-bold text-rose-400">
              {formatVCoins(fight.stats.redPool)} PTS
            </span>
          </div>

          <div className="mt-3 divide-y divide-white/[0.05]">
            {redBets.length === 0 ? (
              <p className="py-5 text-center text-xs text-zinc-500">
                Sin pronósticos todavía.
              </p>
            ) : (
              redBets.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="font-medium text-zinc-200">
                    {b.user.displayName}
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-amber-300">
                      {formatVCoins(b.amount)} PTS
                    </span>
                    <span className="text-zinc-500">
                      @{formatOdds(b.oddsAtPlacement)}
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

        <div className="velada-card rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <h3 className="font-display text-xl text-white">
              ESQUINA AZUL · {fight.blueFighter.name.toUpperCase()} ({blueBets.length})
            </h3>
            <span className="font-mono text-xs font-bold text-blue-400">
              {formatVCoins(fight.stats.bluePool)} PTS
            </span>
          </div>

          <div className="mt-3 divide-y divide-white/[0.05]">
            {blueBets.length === 0 ? (
              <p className="py-5 text-center text-xs text-zinc-500">
                Sin pronósticos todavía.
              </p>
            ) : (
              blueBets.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="font-medium text-zinc-200">
                    {b.user.displayName}
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-amber-300">
                      {formatVCoins(b.amount)} PTS
                    </span>
                    <span className="text-zinc-500">
                      @{formatOdds(b.oddsAtPlacement)}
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
      </section>
    </div>
  );
}
