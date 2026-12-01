"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Crown, Trophy, X } from "lucide-react";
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
  index?: number;
  userBalance: number | null;
  userFighterId?: string | null;
  allowFighterSelfBet?: boolean;
}

export function FightVsCard({
  fight,
  index = 0,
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
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.25) }}
        className={cn(
          "group relative overflow-hidden rounded-2xl transition-colors sm:rounded-3xl",
          fight.isMainEvent
            ? "velada-card-gold"
            : "velada-card hover:border-white/15"
        )}
      >
        {/* Subtle Corner Lighting */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-rose-600/10 via-transparent to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-blue-600/10 via-transparent to-transparent" />

        {/* Header */}
        <div className="relative flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2">
            {fight.isMainEvent && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-zinc-950">
                <Crown className="h-3 w-3" />
                Estelar
              </span>
            )}
            <span className="truncate text-xs font-semibold text-zinc-200">
              {fight.title}
            </span>
            <span className="hidden text-xs text-zinc-500 sm:inline">
              · {fight.category}
            </span>
          </div>

          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
              statusMeta.badgeClass
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
            {statusMeta.label}
          </span>
        </div>

        {/* VS Poster */}
        <div className="relative grid grid-cols-11 items-end gap-1 px-3 pt-4 sm:px-6 sm:pt-6">
          {/* RED */}
          <div
            className={cn(
              "col-span-5 flex flex-col items-center text-center transition",
              blueWon && "opacity-50 grayscale-[40%]"
            )}
          >
            <Link
              href={`/combates/${fight.slug}`}
              className="relative block h-36 w-full max-w-[165px] sm:h-48 sm:max-w-[190px]"
            >
              {redWon && (
                <span className="absolute -top-1 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-zinc-950 shadow">
                  <Trophy className="h-3 w-3" />
                  Victoria
                </span>
              )}
              <FighterPortrait
                src={fight.redFighter.photoUrl}
                alt={fight.redFighter.name}
                corner="RED"
                className="h-full w-full drop-shadow-[0_10px_22px_rgba(225,29,72,0.24)] transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>

            <div className="mt-1.5 w-full">
              <h3 className="font-display truncate text-2xl leading-none text-white sm:text-4xl">
                {fight.redFighter.name.toUpperCase()}
              </h3>
              <p className="truncate text-[11px] text-zinc-400 sm:text-xs">
                {fight.redFighter.nickname}
              </p>
            </div>
          </div>

          {/* VS */}
          <div className="col-span-1 flex flex-col items-center justify-center pb-9 sm:pb-12">
            <span
              className={cn(
                "font-display text-xl sm:text-3xl",
                fight.isMainEvent ? "text-amber-400" : "text-zinc-500"
              )}
            >
              VS
            </span>
          </div>

          {/* BLUE */}
          <div
            className={cn(
              "col-span-5 flex flex-col items-center text-center transition",
              redWon && "opacity-50 grayscale-[40%]"
            )}
          >
            <Link
              href={`/combates/${fight.slug}`}
              className="relative block h-36 w-full max-w-[165px] sm:h-48 sm:max-w-[190px]"
            >
              {blueWon && (
                <span className="absolute -top-1 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-zinc-950 shadow">
                  <Trophy className="h-3 w-3" />
                  Victoria
                </span>
              )}
              <FighterPortrait
                src={fight.blueFighter.photoUrl}
                alt={fight.blueFighter.name}
                corner="BLUE"
                className="h-full w-full drop-shadow-[0_10px_22px_rgba(59,130,246,0.24)] transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>

            <div className="mt-1.5 w-full">
              <h3 className="font-display truncate text-2xl leading-none text-white sm:text-4xl">
                {fight.blueFighter.name.toUpperCase()}
              </h3>
              <p className="truncate text-[11px] text-zinc-400 sm:text-xs">
                {fight.blueFighter.nickname}
              </p>
            </div>
          </div>
        </div>

        {/* Odds & Support Footer */}
        <div className="relative mt-3.5 border-t border-white/[0.06] bg-black/30 px-3.5 py-3.5 sm:px-6 sm:py-4">
          {fight.status === "FINALIZADO" && fight.winnerCorner && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs">
              <span className="font-semibold text-amber-200">
                {fight.winnerCorner === "DRAW"
                  ? "Resultado: Empate"
                  : `Ganador: ${
                      fight.winnerCorner === "RED"
                        ? fight.redFighter.name
                        : fight.blueFighter.name
                    } · ${formatFinishMethod(fight.winMethod)}`}
              </span>
              <Link
                href={`/combates/${fight.slug}#jueces`}
                className="font-semibold text-amber-400 hover:underline"
              >
                Tarjetas →
              </Link>
            </div>
          )}

          {/* Animated Support Bar */}
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
            <span className="text-rose-400">{fight.stats.redPercent}%</span>
            <span className="font-mono text-[11px] text-zinc-500">
              {formatVCoins(fight.stats.totalPool)} PTS en juego
            </span>
            <span className="text-blue-400">{fight.stats.bluePercent}%</span>
          </div>

          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <motion.div
              initial={{ width: "50%" }}
              animate={{ width: `${fight.stats.redPercent}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 22 }}
              className="h-full bg-rose-500"
            />
            <motion.div
              initial={{ width: "50%" }}
              animate={{ width: `${fight.stats.bluePercent}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 22 }}
              className="h-full bg-blue-500"
            />
          </div>

          {/* Clean 3-Button Odds Row */}
          <div className="mt-3 grid grid-cols-12 gap-2">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={fight.status !== "APUESTAS_ABIERTAS"}
              onClick={() => setQuickBetCorner("RED")}
              className="col-span-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left transition hover:border-rose-500/50 hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-45 sm:col-span-4"
            >
              <span className="truncate text-xs font-semibold text-zinc-200">
                {fight.redFighter.name}
              </span>
              <span className="ml-1.5 font-mono text-xs font-extrabold text-emerald-400 sm:text-sm">
                {formatOdds(fight.stats.redOdds)}
              </span>
            </motion.button>

            <Link
              href={`/combates/${fight.slug}`}
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white sm:col-span-4"
              title="Ver Cara a Cara y Ficha"
            >
              <span className="hidden sm:inline">Ficha y Jueces</span>
              <ChevronRight className="h-4 w-4" />
            </Link>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={fight.status !== "APUESTAS_ABIERTAS"}
              onClick={() => setQuickBetCorner("BLUE")}
              className="col-span-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left transition hover:border-blue-500/50 hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-45 sm:col-span-4"
            >
              <span className="truncate text-xs font-semibold text-zinc-200">
                {fight.blueFighter.name}
              </span>
              <span className="ml-1.5 font-mono text-xs font-extrabold text-emerald-400 sm:text-sm">
                {formatOdds(fight.stats.blueOdds)}
              </span>
            </motion.button>
          </div>
        </div>
      </motion.article>

      {/* Quick Bet Drawer */}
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
              initial={{ y: 32, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 32, opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md"
            >
              <button
                type="button"
                onClick={() => setQuickBetCorner(null)}
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-400 hover:text-white"
                aria-label="Cerrar"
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
