"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  Coins,
  Crown,
  Scale,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
import { BetSlip } from "@/components/bets/BetSlip";
import {
  cn,
  formatFightStatus,
  formatFinishMethod,
  formatOdds,
  formatVCoins,
} from "@/lib/utils";

export interface FightCardData {
  id: string;
  slug: string;
  orderIndex: number;
  title: string;
  category: string;
  isMainEvent: boolean;
  status: string;
  winnerCorner: "RED" | "BLUE" | "DRAW" | null;
  winMethod: string | null;
  redFighter: {
    id: string;
    slug: string;
    name: string;
    nickname: string;
    photoUrl: string;
    weightKg: number;
    heightCm: number;
  };
  blueFighter: {
    id: string;
    slug: string;
    name: string;
    nickname: string;
    photoUrl: string;
    weightKg: number;
    heightCm: number;
  };
  stats: {
    redPool: number;
    bluePool: number;
    totalPool: number;
    redOdds: number;
    blueOdds: number;
    redPercent: number;
    bluePercent: number;
    redBettorsCount: number;
    blueBettorsCount: number;
    totalBetsCount: number;
  };
  scorecards?: Array<{ id: string }>;
}

interface FightVsCardProps {
  fight: FightCardData;
  userBalance: number | null;
  userFighterId?: string | null;
  allowFighterSelfBet?: boolean;
}

export function FightVsCard({
  fight,
  userBalance,
  userFighterId = null,
  allowFighterSelfBet = false,
}: FightVsCardProps) {
  const [quickBetCorner, setQuickBetCorner] = useState<"RED" | "BLUE" | null>(
    null
  );

  const statusMeta = formatFightStatus(fight.status);
  const redWon = fight.status === "FINALIZADO" && fight.winnerCorner === "RED";
  const blueWon = fight.status === "FINALIZADO" && fight.winnerCorner === "BLUE";

  return (
    <>
      <motion.article
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "group relative overflow-hidden rounded-3xl transition-shadow",
          fight.isMainEvent
            ? "velada-card-gold"
            : "velada-card hover:border-white/20"
        )}
      >
        {/* Background Corner Gradients */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-rose-600/12 via-rose-600/5 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-blue-600/12 via-blue-600/5 to-transparent" />

        {/* Card Top Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            {fight.isMainEvent && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-zinc-950">
                <Crown className="h-3 w-3" />
                MAIN EVENT
              </span>
            )}
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              {fight.title}
            </span>
            <span className="hidden text-xs text-zinc-500 sm:inline">
              · {fight.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 text-xs font-medium text-zinc-400 sm:inline-flex">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono">{formatVCoins(fight.stats.totalPool)}</span> VC en juego
            </span>

            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                statusMeta.badgeClass
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
              {statusMeta.label}
            </span>
          </div>
        </div>

        {/* Main VS Poster Stage */}
        <div className="relative grid grid-cols-12 items-end gap-2 px-3 pt-5 sm:px-6 sm:pt-6">
          {/* RED CORNER */}
          <div
            className={cn(
              "col-span-5 flex flex-col items-center text-center transition",
              blueWon && "opacity-55 grayscale-[35%]"
            )}
          >
            <div className="relative h-40 w-full max-w-[190px] sm:h-52">
              {redWon && (
                <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black uppercase text-zinc-950 shadow-lg">
                  <Trophy className="h-3 w-3" />
                  GANADOR
                </div>
              )}
              <FighterPortrait
                src={fight.redFighter.photoUrl}
                alt={fight.redFighter.name}
                corner="RED"
                className="h-full w-full drop-shadow-[0_10px_25px_rgba(225,29,72,0.28)] transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </div>

            <div className="mt-2 w-full">
              <span className="inline-block rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-rose-400">
                Esquina Roja
              </span>
              <h3 className="font-display mt-1 text-3xl leading-none tracking-wide text-white sm:text-5xl">
                {fight.redFighter.name.toUpperCase()}
              </h3>
              <p className="truncate text-xs font-medium text-zinc-400">
                &ldquo;{fight.redFighter.nickname}&rdquo;
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                {fight.redFighter.weightKg} kg · {fight.redFighter.heightCm} cm
              </p>
            </div>
          </div>

          {/* CENTER VS EMBLEM */}
          <div className="col-span-2 flex flex-col items-center justify-center pb-10 sm:pb-14">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xl sm:h-16 sm:w-16",
                fight.isMainEvent
                  ? "border-amber-400/60 bg-gradient-to-br from-amber-500/30 to-zinc-950 text-amber-300"
                  : "border-white/15 bg-zinc-900/90 text-white"
              )}
            >
              <span className="font-display text-2xl tracking-wider sm:text-4xl">
                VS
              </span>
            </div>
            <span className="mt-2 text-center font-mono text-[10px] text-zinc-500">
              4 ROUNDS
            </span>
          </div>

          {/* BLUE CORNER */}
          <div
            className={cn(
              "col-span-5 flex flex-col items-center text-center transition",
              redWon && "opacity-55 grayscale-[35%]"
            )}
          >
            <div className="relative h-40 w-full max-w-[190px] sm:h-52">
              {blueWon && (
                <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black uppercase text-zinc-950 shadow-lg">
                  <Trophy className="h-3 w-3" />
                  GANADOR
                </div>
              )}
              <FighterPortrait
                src={fight.blueFighter.photoUrl}
                alt={fight.blueFighter.name}
                corner="BLUE"
                className="h-full w-full drop-shadow-[0_10px_25px_rgba(59,130,246,0.28)] transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </div>

            <div className="mt-2 w-full">
              <span className="inline-block rounded bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-blue-400">
                Esquina Azul
              </span>
              <h3 className="font-display mt-1 text-3xl leading-none tracking-wide text-white sm:text-5xl">
                {fight.blueFighter.name.toUpperCase()}
              </h3>
              <p className="truncate text-xs font-medium text-zinc-400">
                &ldquo;{fight.blueFighter.nickname}&rdquo;
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                {fight.blueFighter.weightKg} kg · {fight.blueFighter.heightCm} cm
              </p>
            </div>
          </div>
        </div>

        {/* Support Percentage Bar + Odds Buttons */}
        <div className="relative mt-4 border-t border-white/[0.07] bg-[#0B0B10]/85 px-4 py-4 sm:px-6">
          {/* Official Verdict Banner if Finalized */}
          {fight.status === "FINALIZADO" && fight.winnerCorner && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs">
              <span className="font-bold text-amber-200">
                🏆 Resultado Oficial:{" "}
                {fight.winnerCorner === "DRAW"
                  ? "Empate Oficial"
                  : `Victoria de ${
                      fight.winnerCorner === "RED"
                        ? fight.redFighter.name
                        : fight.blueFighter.name
                    }`}{" "}
                ({formatFinishMethod(fight.winMethod)})
              </span>
              {fight.scorecards && fight.scorecards.length > 0 && (
                <Link
                  href={`/combates/${fight.slug}#jueces`}
                  className="inline-flex items-center gap-1 font-bold text-amber-400 hover:underline"
                >
                  <Scale className="h-3.5 w-3.5" />
                  Ver {fight.scorecards.length} tarjetas de jueces
                </Link>
              )}
            </div>
          )}

          {/* Tug of War Support Bar */}
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="text-rose-400">
              {fight.stats.redPercent}% apoyo ({formatVCoins(fight.stats.redPool)} VC)
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
              <Users className="h-3 w-3" />
              {fight.stats.totalBetsCount} apuestas
            </span>
            <span className="text-blue-400">
              ({formatVCoins(fight.stats.bluePool)} VC) {fight.stats.bluePercent}% apoyo
            </span>
          </div>

          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-800 p-0.5">
            <motion.div
              initial={{ width: "50%" }}
              animate={{ width: `${fight.stats.redPercent}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full rounded-l-full bg-gradient-to-r from-rose-600 to-rose-400"
            />
            <motion.div
              initial={{ width: "50%" }}
              animate={{ width: `${fight.stats.bluePercent}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full rounded-r-full bg-gradient-to-l from-blue-600 to-sky-400"
            />
          </div>

          {/* Interactive Odds & Cara a Cara Row */}
          <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-12">
            <button
              type="button"
              disabled={fight.status !== "APUESTAS_ABIERTAS"}
              onClick={() => setQuickBetCorner("RED")}
              className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-left transition hover:border-rose-400 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-55 sm:col-span-4"
            >
              <div>
                <span className="block text-[10px] font-bold uppercase text-rose-300">
                  Gana {fight.redFighter.name}
                </span>
                <span className="text-xs font-semibold text-zinc-300">
                  Apostar Roja
                </span>
              </div>
              <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-mono text-sm font-black text-emerald-300">
                {formatOdds(fight.stats.redOdds)}
              </span>
            </button>

            <Link
              href={`/combates/${fight.slug}`}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:border-amber-400/50 hover:bg-white/[0.1] sm:col-span-4"
            >
              <Swords className="h-3.5 w-3.5 text-amber-400" />
              Cara a Cara & Tarjetas
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            </Link>

            <button
              type="button"
              disabled={fight.status !== "APUESTAS_ABIERTAS"}
              onClick={() => setQuickBetCorner("BLUE")}
              className="flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-500/10 px-3.5 py-2.5 text-left transition hover:border-blue-400 hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-55 sm:col-span-4"
            >
              <div>
                <span className="block text-[10px] font-bold uppercase text-blue-300">
                  Gana {fight.blueFighter.name}
                </span>
                <span className="text-xs font-semibold text-zinc-300">
                  Apostar Azul
                </span>
              </div>
              <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-mono text-sm font-black text-emerald-300">
                {formatOdds(fight.stats.blueOdds)}
              </span>
            </button>
          </div>
        </div>
      </motion.article>

      {/* Modal / Drawer de Boleto Rápido */}
      <AnimatePresence>
        {quickBetCorner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-sm sm:items-center"
            onClick={() => setQuickBetCorner(null)}
          >
            <motion.div
              initial={{ y: 40, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 40, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg"
            >
              <button
                type="button"
                onClick={() => setQuickBetCorner(null)}
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-300 hover:text-white"
                aria-label="Cerrar boleto"
              >
                <X className="h-4 w-4" />
              </button>

              <BetSlip
                fight={fight}
                userBalance={userBalance}
                userFighterId={userFighterId}
                allowFighterSelfBet={allowFighterSelfBet}
                defaultCorner={quickBetCorner}
                onSuccess={() => setQuickBetCorner(null)}
                compact
              />

              <div className="mt-2 text-center">
                <Link
                  href={`/combates/${fight.slug}`}
                  onClick={() => setQuickBetCorner(null)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                >
                  <Zap className="h-3 w-3" />
                  Abrir ficha completa Tale of the Tape de {fight.redFighter.name} vs {fight.blueFighter.name}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
