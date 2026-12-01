import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Crown,
  Flame,
  MessageSquareQuote,
  Scale,
  Shield,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getFightDetailBySlug,
  getOrCreateEventConfig,
} from "@/lib/queries";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
import { BetSlip } from "@/components/bets/BetSlip";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { ConfettiOnMount } from "@/components/ui/ConfettiCelebration";
import { LivePulseRefresher } from "@/components/ui/LivePulseRefresher";
import {
  cn,
  formatBetMethodPick,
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
      ? "Empate Oficial"
      : null;

  const taleRows = [
    {
      label: "Apodo Oficial",
      red: `“${fight.redFighter.nickname}”`,
      blue: `“${fight.blueFighter.nickname}”`,
    },
    {
      label: "Edad",
      red: `${fight.redFighter.age} años`,
      blue: `${fight.blueFighter.age} años`,
    },
    {
      label: "Peso Oficial",
      red: `${fight.redFighter.weightKg} kg`,
      blue: `${fight.blueFighter.weightKg} kg`,
    },
    {
      label: "Altura",
      red: `${fight.redFighter.heightCm} cm`,
      blue: `${fight.blueFighter.heightCm} cm`,
    },
    {
      label: "Alcance (Envergadura)",
      red: `${fight.redFighter.reachCm} cm`,
      blue: `${fight.blueFighter.reachCm} cm`,
    },
    {
      label: "Guardia",
      red: fight.redFighter.stance,
      blue: fight.blueFighter.stance,
    },
    {
      label: "Estilo de Boxeo",
      red: fight.redFighter.style,
      blue: fight.blueFighter.style,
    },
    {
      label: "Esquina / Entrenador",
      red: fight.redFighter.cornerCoach,
      blue: fight.blueFighter.cornerCoach,
    },
    {
      label: "Cuota Actual",
      red: formatOdds(fight.stats.redOdds),
      blue: formatOdds(fight.stats.blueOdds),
      highlight: true,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <LivePulseRefresher intervalMs={10000} />
      <ConfettiOnMount active={isFinalized} />

      {/* Back Link */}
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-zinc-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a la Cartelera
        </Link>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider",
            statusMeta.badgeClass
          )}
        >
          <span className={cn("h-2 w-2 rounded-full", statusMeta.dotClass)} />
          {statusMeta.label}
        </span>
      </div>

      {/* HERO CARA A CARA */}
      <section
        className={cn(
          "relative overflow-hidden rounded-3xl p-5 sm:p-8",
          fight.isMainEvent ? "velada-card-gold" : "velada-card"
        )}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-rose-600/18 via-rose-600/5 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-blue-600/18 via-blue-600/5 to-transparent" />

        <div className="relative text-center">
          {fight.isMainEvent && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-black uppercase tracking-widest text-zinc-950">
              <Crown className="h-3.5 w-3.5" />
              MAIN EVENT ESTELAR
            </span>
          )}
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-zinc-400">
            {fight.title} · {fight.category}
          </p>
        </div>

        <div className="relative mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          {/* Red Fighter */}
          <div className="flex flex-col items-center text-center md:col-span-5">
            <div className="relative h-56 w-52 sm:h-72 sm:w-64">
              {isFinalized && fight.winnerCorner === "RED" && (
                <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-black uppercase text-zinc-950 shadow-xl">
                  <Trophy className="h-3.5 w-3.5" />
                  CAMPEÓN OFICIAL
                </div>
              )}
              <FighterPortrait
                src={fight.redFighter.photoUrl}
                alt={fight.redFighter.name}
                corner="RED"
                className="h-full w-full drop-shadow-[0_14px_34px_rgba(225,29,72,0.35)]"
              />
            </div>
            <span className="rounded bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-rose-300">
              Esquina Roja
            </span>
            <h1 className="font-display mt-1 text-5xl leading-none text-white sm:text-6xl">
              {fight.redFighter.name.toUpperCase()}
            </h1>
            <p className="text-sm font-semibold text-amber-300">
              &ldquo;{fight.redFighter.nickname}&rdquo;
            </p>
            <p className="mt-2 max-w-xs text-xs italic text-zinc-300">
              &ldquo;{fight.redFighter.quote}&rdquo;
            </p>
          </div>

          {/* Center VS */}
          <div className="flex flex-col items-center justify-center md:col-span-2">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-400/50 bg-zinc-950/90 shadow-[0_0_40px_rgba(245,158,11,0.25)]">
              <span className="font-display text-5xl text-amber-400">VS</span>
            </div>
            <span className="mt-2 font-mono text-xs font-bold text-zinc-400">
              {config.roundsPerFight} ASALTOS · {config.restSeconds}s DESCANSO
            </span>
            <span className="mt-1 font-mono text-xs text-emerald-400">
              Pool: {formatVCoins(fight.stats.totalPool)} VC
            </span>
          </div>

          {/* Blue Fighter */}
          <div className="flex flex-col items-center text-center md:col-span-5">
            <div className="relative h-56 w-52 sm:h-72 sm:w-64">
              {isFinalized && fight.winnerCorner === "BLUE" && (
                <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-black uppercase text-zinc-950 shadow-xl">
                  <Trophy className="h-3.5 w-3.5" />
                  CAMPEÓN OFICIAL
                </div>
              )}
              <FighterPortrait
                src={fight.blueFighter.photoUrl}
                alt={fight.blueFighter.name}
                corner="BLUE"
                className="h-full w-full drop-shadow-[0_14px_34px_rgba(59,130,246,0.35)]"
              />
            </div>
            <span className="rounded bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-blue-300">
              Esquina Azul
            </span>
            <h2 className="font-display mt-1 text-5xl leading-none text-white sm:text-6xl">
              {fight.blueFighter.name.toUpperCase()}
            </h2>
            <p className="text-sm font-semibold text-sky-300">
              &ldquo;{fight.blueFighter.nickname}&rdquo;
            </p>
            <p className="mt-2 max-w-xs text-xs italic text-zinc-300">
              &ldquo;{fight.blueFighter.quote}&rdquo;
            </p>
          </div>
        </div>

        {/* Support Bar */}
        <div className="relative mt-8 border-t border-white/10 pt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-extrabold sm:text-sm">
            <span className="text-rose-400">
              {fight.redFighter.name.toUpperCase()} · {fight.stats.redPercent}% ({formatVCoins(fight.stats.redPool)} VC)
            </span>
            <span className="text-blue-400">
              ({formatVCoins(fight.stats.bluePool)} VC) {fight.stats.bluePercent}% · {fight.blueFighter.name.toUpperCase()}
            </span>
          </div>
          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-zinc-900 p-0.5">
            <div
              style={{ width: `${fight.stats.redPercent}%` }}
              className="h-full rounded-l-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-500"
            />
            <div
              style={{ width: `${fight.stats.bluePercent}%` }}
              className="h-full rounded-r-full bg-gradient-to-l from-blue-600 to-sky-400 transition-all duration-500"
            />
          </div>
        </div>
      </section>

      {/* SECCIÓN DESTACADA: VEREDICTO OFICIAL Y TARJETAS DE LOS JUECES */}
      <section id="jueces" className="mt-8">
        {isFinalized ? (
          <div className="velada-card-gold rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-500/25 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-zinc-950 shadow-lg">
                  <Trophy className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
                    RESULTADO OFICIAL HOMOLOGADO
                  </span>
                  <h2 className="font-display text-3xl text-white sm:text-5xl">
                    {fight.winnerCorner === "DRAW"
                      ? "EMPATE OFICIAL"
                      : `GANADOR: ${winnerName?.toUpperCase()}`}{" "}
                    · {formatFinishMethod(fight.winMethod).toUpperCase()}
                  </h2>
                </div>
              </div>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-300">
                ✓ Apuestas V-Coins Liquidadas
              </span>
            </div>

            {fight.officialSummary && (
              <p className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-zinc-200">
                <strong className="text-amber-300">Comunicado de Organización:</strong>{" "}
                {fight.officialSummary}
              </p>
            )}

            {/* Tarjetas Round por Round de los Jueces */}
            <div className="mt-6">
              <h3 className="font-display flex items-center gap-2 text-2xl text-white">
                <Scale className="h-5 w-5 text-sky-400" />
                TARJETAS OFICIALES DE LOS JUECES (ASALTOS 1 – 4)
              </h3>

              {fight.scorecards.length === 0 ? (
                <p className="mt-3 text-sm text-zinc-400">
                  El resultado se determinó directamente desde mesa central sin tarjetas publicadas.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {fight.scorecards.map((card) => (
                    <div
                      key={card.id}
                      className="rounded-2xl border border-white/12 bg-[#0B0B10]/95 p-5"
                    >
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">
                            {card.judge.displayName}
                          </span>
                          <RoleBadge role="JUDGE" />
                        </div>
                        <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300">
                          {card.winnerPick === "RED"
                            ? `Vota ${fight.redFighter.name}`
                            : card.winnerPick === "BLUE"
                            ? `Vota ${fight.blueFighter.name}`
                            : "Vota Empate"}{" "}
                          · {formatFinishMethod(card.methodPick)}
                        </span>
                      </div>

                      {/* Tabla Round por Round */}
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-center font-mono text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[11px] text-zinc-400">
                              <th className="py-1.5 text-left font-sans">ESQUINA</th>
                              <th className="py-1.5">R1</th>
                              <th className="py-1.5">R2</th>
                              <th className="py-1.5">R3</th>
                              <th className="py-1.5">R4</th>
                              <th className="py-1.5 font-extrabold text-amber-400">
                                TOTAL
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-white/[0.05] text-rose-300">
                              <td className="py-2 text-left font-sans font-bold">
                                {fight.redFighter.name}
                              </td>
                              <td>{card.r1Red}</td>
                              <td>{card.r2Red}</td>
                              <td>{card.r3Red}</td>
                              <td>{card.r4Red}</td>
                              <td className="text-sm font-black text-white">
                                {card.totalRed}
                              </td>
                            </tr>
                            <tr className="text-blue-300">
                              <td className="py-2 text-left font-sans font-bold">
                                {fight.blueFighter.name}
                              </td>
                              <td>{card.r1Blue}</td>
                              <td>{card.r2Blue}</td>
                              <td>{card.r3Blue}</td>
                              <td>{card.r4Blue}</td>
                              <td className="text-sm font-black text-white">
                                {card.totalBlue}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {card.bestMoment && (
                        <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-200">
                          <strong>⚡ Momento clave:</strong> {card.bestMoment}
                        </div>
                      )}

                      {card.verdictText && (
                        <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                          <strong className="text-white">Veredicto del Juez:</strong>{" "}
                          &ldquo;{card.verdictText}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="velada-card flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
            <div className="flex items-center gap-3">
              <Scale className="h-5 w-5 text-sky-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Tarjetas Oficiales de los Jueces (Asaltos 1 a 4)
                </h3>
                <p className="text-xs text-zinc-400">
                  Las puntuaciones asalto por asalto y comentarios de los jueces se publicarán aquí en cuanto el combate finalice.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-300">
              {fight.scorecards.length} tarjeta(s) listas en mesa
            </span>
          </div>
        )}
      </section>

      {/* TALE OF THE TAPE + BOLETO INTEGRADO */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Comparativa Tale of the Tape */}
        <div className="velada-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
            <Shield className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-3xl tracking-wide text-white">
                TALE OF THE TAPE · COMPARATIVA FÍSICA
              </h2>
              <p className="text-xs text-zinc-400">
                Datos oficiales registrados en vestuario antes de subir al ring
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-white/[0.06]">
            {taleRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 items-center py-3 text-xs sm:text-sm"
              >
                <div
                  className={cn(
                    "font-bold",
                    row.highlight
                      ? "font-mono text-base text-emerald-400"
                      : "text-rose-200"
                  )}
                >
                  {row.red}
                </div>
                <div className="text-center text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  {row.label}
                </div>
                <div
                  className={cn(
                    "text-right font-bold",
                    row.highlight
                      ? "font-mono text-base text-emerald-400"
                      : "text-blue-200"
                  )}
                >
                  {row.blue}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Boleto de Apuesta Integrado */}
        <div className="lg:col-span-5">
          <BetSlip
            fight={fight}
            userBalance={user?.balance ?? null}
            userFighterId={user?.fighterId ?? null}
            allowFighterSelfBet={config.allowFighterSelfBet}
          />
        </div>
      </section>

      {/* LISTADO COMPLETO DE QUIÉN APOSTÓ POR CADA LUCHADOR */}
      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-3xl tracking-wide text-white">
            LIBRO PÚBLICO DE APOYOS ({fight.bets.length} APUESTAS)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Bancada Esquina Roja */}
          <div className="velada-card rounded-3xl border-t-2 border-t-rose-500 p-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400">
                  BANCADA ESQUINA ROJA
                </span>
                <h3 className="font-display text-2xl text-white">
                  CON {fight.redFighter.name.toUpperCase()} ({redBets.length})
                </h3>
              </div>
              <span className="font-mono text-sm font-extrabold text-rose-300">
                {formatVCoins(fight.stats.redPool)} VC
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {redBets.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  Nadie ha entrado aún en la Esquina Roja. ¡Cuota jugosa disponible!
                </p>
              ) : (
                redBets.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-white/[0.06] bg-black/35 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">
                          {b.user.displayName}
                        </span>
                        <RoleBadge role={b.user.role} isVip={b.user.isVip} />
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-xs font-extrabold text-amber-300">
                          {formatVCoins(b.amount)} VC
                        </span>
                        <span className="ml-1.5 font-mono text-[11px] text-emerald-400">
                          @{formatOdds(b.oddsAtPlacement)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        {b.methodPick
                          ? formatBetMethodPick(b.methodPick)
                          : "Ganador directo"}
                      </span>
                      <span>{timeAgoEs(b.createdAt)}</span>
                    </div>
                    {b.message && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs italic text-zinc-300">
                        <MessageSquareQuote className="h-3 w-3 shrink-0 text-rose-400" />
                        &ldquo;{b.message}&rdquo;
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Bancada Esquina Azul */}
          <div className="velada-card rounded-3xl border-t-2 border-t-blue-500 p-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-400">
                  BANCADA ESQUINA AZUL
                </span>
                <h3 className="font-display text-2xl text-white">
                  CON {fight.blueFighter.name.toUpperCase()} ({blueBets.length})
                </h3>
              </div>
              <span className="font-mono text-sm font-extrabold text-blue-300">
                {formatVCoins(fight.stats.bluePool)} VC
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {blueBets.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  Nadie ha entrado aún en la Esquina Azul. ¡Sé el primero!
                </p>
              ) : (
                blueBets.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-white/[0.06] bg-black/35 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">
                          {b.user.displayName}
                        </span>
                        <RoleBadge role={b.user.role} isVip={b.user.isVip} />
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-xs font-extrabold text-amber-300">
                          {formatVCoins(b.amount)} VC
                        </span>
                        <span className="ml-1.5 font-mono text-[11px] text-emerald-400">
                          @{formatOdds(b.oddsAtPlacement)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        {b.methodPick
                          ? formatBetMethodPick(b.methodPick)
                          : "Ganador directo"}
                      </span>
                      <span>{timeAgoEs(b.createdAt)}</span>
                    </div>
                    {b.message && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs italic text-zinc-300">
                        <MessageSquareQuote className="h-3 w-3 shrink-0 text-blue-400" />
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
    </div>
  );
}
