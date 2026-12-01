"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Coins, Crown, Flame, Swords } from "lucide-react";
import { BetSlip, type BetSlipFightInfo } from "@/components/bets/BetSlip";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
import {
  cn,
  formatFightStatus,
  formatOdds,
  formatVCoins,
} from "@/lib/utils";

interface SportsbookFight extends BetSlipFightInfo {
  orderIndex: number;
  category: string;
  isMainEvent: boolean;
  redFighter: {
    id: string;
    slug: string;
    name: string;
    nickname: string;
    photoUrl: string;
  };
  blueFighter: {
    id: string;
    slug: string;
    name: string;
    nickname: string;
    photoUrl: string;
  };
  stats: {
    redPool: number;
    bluePool: number;
    totalPool: number;
    redOdds: number;
    blueOdds: number;
    redPercent: number;
    bluePercent: number;
    totalBetsCount: number;
  };
}

export function SportsbookBoard({
  fights,
  userBalance,
  userFighterId,
  allowFighterSelfBet,
}: {
  fights: SportsbookFight[];
  userBalance: number | null;
  userFighterId: string | null;
  allowFighterSelfBet: boolean;
}) {
  const firstOpen =
    fights.find((f) => f.status === "APUESTAS_ABIERTAS") ?? fights[0];
  const [activeFightId, setActiveFightId] = useState<string>(
    firstOpen?.id ?? ""
  );
  const [activeCorner, setActiveCorner] = useState<"RED" | "BLUE">("RED");

  const activeFight =
    fights.find((f) => f.id === activeFightId) ?? fights[0] ?? null;

  const handleSelectOdd = (fightId: string, corner: "RED" | "BLUE") => {
    setActiveFightId(fightId);
    setActiveCorner(corner);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      document
        .getElementById("sportsbook-slip")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Dense Sportsbook Odds Table */}
      <div className="space-y-3 lg:col-span-7">
        {fights.map((fight) => {
          const statusMeta = formatFightStatus(fight.status);
          const isSelected = fight.id === activeFight?.id;

          return (
            <div
              key={fight.id}
              className={cn(
                "velada-card rounded-2xl p-4 transition",
                isSelected && "border-amber-400/50 ring-1 ring-amber-400/25",
                fight.isMainEvent && "velada-card-gold"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  {fight.isMainEvent && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black uppercase text-zinc-950">
                      <Crown className="h-3 w-3" />
                      ESTELAR
                    </span>
                  )}
                  <span className="font-bold text-zinc-200">{fight.title}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                    <Coins className="h-3 w-3 text-amber-400" />
                    {formatVCoins(fight.stats.totalPool)} VC
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase",
                      statusMeta.badgeClass
                    )}
                  >
                    <span
                      className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)}
                    />
                    {statusMeta.label}
                  </span>
                </div>
              </div>

              {/* Compact 2-Button Sportsbook Odds Row */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectOdd(fight.id, "RED")}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-2.5 text-left transition",
                    isSelected && activeCorner === "RED"
                      ? "border-rose-500 bg-rose-600/20"
                      : "border-white/10 bg-[#0B0B10] hover:border-rose-500/40"
                  )}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-rose-500/10">
                      <FighterPortrait
                        src={fight.redFighter.photoUrl}
                        alt={fight.redFighter.name}
                        corner="RED"
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate font-display text-xl leading-none text-white">
                        {fight.redFighter.name.toUpperCase()}
                      </span>
                      <span className="block truncate text-[11px] text-rose-300">
                        {fight.stats.redPercent}% apoyo
                      </span>
                    </div>
                  </div>

                  <span className="ml-2 shrink-0 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 font-mono text-sm font-black text-emerald-300">
                    {formatOdds(fight.stats.redOdds)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectOdd(fight.id, "BLUE")}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-2.5 text-left transition",
                    isSelected && activeCorner === "BLUE"
                      ? "border-blue-500 bg-blue-600/20"
                      : "border-white/10 bg-[#0B0B10] hover:border-blue-500/40"
                  )}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-blue-500/10">
                      <FighterPortrait
                        src={fight.blueFighter.photoUrl}
                        alt={fight.blueFighter.name}
                        corner="BLUE"
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate font-display text-xl leading-none text-white">
                        {fight.blueFighter.name.toUpperCase()}
                      </span>
                      <span className="block truncate text-[11px] text-blue-300">
                        {fight.stats.bluePercent}% apoyo
                      </span>
                    </div>
                  </div>

                  <span className="ml-2 shrink-0 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 font-mono text-sm font-black text-emerald-300">
                    {formatOdds(fight.stats.blueOdds)}
                  </span>
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3 w-3 text-amber-400" />
                  {fight.stats.totalBetsCount} apuestas registradas
                </span>
                <Link
                  href={`/combates/${fight.slug}`}
                  className="inline-flex items-center gap-0.5 font-semibold text-amber-400 hover:underline"
                >
                  <Swords className="mr-1 h-3 w-3" />
                  Ver Cara a Cara
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right: Sticky Live BetSlip */}
      <div id="sportsbook-slip" className="lg:col-span-5">
        <div className="lg:sticky lg:top-20">
          {activeFight && (
            <BetSlip
              key={`${activeFight.id}-${activeCorner}`}
              fight={activeFight}
              userBalance={userBalance}
              userFighterId={userFighterId}
              allowFighterSelfBet={allowFighterSelfBet}
              defaultCorner={activeCorner}
            />
          )}
        </div>
      </div>
    </div>
  );
}
