"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn, formatOdds, formatVCoins, timeAgoEs } from "@/lib/utils";

export interface PublicBetFeedItem {
  id: string;
  amount: number;
  pickedCorner: "RED" | "BLUE" | "DRAW";
  methodPick: "KO_TKO" | "DECISION" | null;
  oddsAtPlacement: number;
  status: "PENDIENTE" | "GANADA" | "PERDIDA" | "REEMBOLSADA";
  payout: number | null;
  message: string | null;
  createdAt: string | Date;
  user: {
    id: string;
    username: string;
    displayName: string;
    role: string;
    isVip: boolean;
  };
  pickedFighter: {
    id: string;
    name: string;
    slug: string;
  };
  fight: {
    id: string;
    slug: string;
    title: string;
    orderIndex: number;
    redFighter: { name: string };
    blueFighter: { name: string };
  };
}

interface LiveBetsFeedProps {
  bets: PublicBetFeedItem[];
  fightsFilterList?: Array<{ id: string; label: string }>;
  showFilters?: boolean;
  title?: string;
}

export function LiveBetsFeed({
  bets,
  fightsFilterList = [],
  showFilters = false,
  title = "ACTIVIDAD EN VIVO",
}: LiveBetsFeedProps) {
  const [selectedFightId, setSelectedFightId] = useState<string>("ALL");

  const filteredBets = useMemo(() => {
    if (selectedFightId === "ALL") return bets;
    return bets.filter((b) => b.fight.id === selectedFightId);
  }, [bets, selectedFightId]);

  return (
    <div className="velada-card rounded-2xl p-5 sm:rounded-3xl sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <h3 className="font-display text-xl tracking-wide text-white sm:text-2xl">
            {title}
          </h3>
        </div>

        {showFilters && fightsFilterList.length > 0 && (
          <select
            value={selectedFightId}
            onChange={(e) => setSelectedFightId(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#09090D] px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-amber-400"
          >
            <option value="ALL">Todos los combates</option>
            {fightsFilterList.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mt-3.5 divide-y divide-white/[0.05]">
        {filteredBets.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            Aún no hay movimientos registrados.
          </p>
        ) : (
          filteredBets.map((bet, idx) => {
            const isRed = bet.pickedCorner === "RED";
            return (
              <motion.div
                key={bet.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-white">
                      {bet.user.displayName}
                    </span>
                    <span className="text-zinc-500">→</span>
                    <Link
                      href={`/combates/${bet.fight.slug}`}
                      className={cn(
                        "font-semibold hover:underline",
                        isRed ? "text-rose-400" : "text-blue-400"
                      )}
                    >
                      {bet.pickedFighter.name}
                    </Link>
                    <span className="font-mono text-zinc-500">
                      @{formatOdds(bet.oddsAtPlacement)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "font-mono font-bold",
                      bet.status === "GANADA"
                        ? "text-emerald-400"
                        : bet.status === "PERDIDA"
                        ? "text-zinc-500 line-through"
                        : "text-amber-300"
                    )}
                  >
                    {bet.status === "GANADA"
                      ? `+${formatVCoins(bet.payout ?? 0)} PTS`
                      : `${formatVCoins(bet.amount)} PTS`}
                  </span>
                  <span className="w-11 text-right text-[11px] text-zinc-500">
                    {timeAgoEs(bet.createdAt)}
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
