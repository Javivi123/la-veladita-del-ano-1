"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Filter, MessageSquareQuote, Search } from "lucide-react";
import { RoleBadge } from "@/components/ui/RoleBadge";
import {
  cn,
  formatBetMethodPick,
  formatOdds,
  formatVCoins,
  timeAgoEs,
} from "@/lib/utils";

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
  title = "MURO PÚBLICO DE APUESTAS EN VIVO",
}: LiveBetsFeedProps) {
  const [selectedFightId, setSelectedFightId] = useState<string>("ALL");
  const [userQuery, setUserQuery] = useState<string>("");

  const filteredBets = useMemo(() => {
    return bets.filter((b) => {
      if (selectedFightId !== "ALL" && b.fight.id !== selectedFightId) {
        return false;
      }
      if (userQuery.trim()) {
        const q = userQuery.trim().toLowerCase();
        const matchUser =
          b.user.displayName.toLowerCase().includes(q) ||
          b.user.username.toLowerCase().includes(q) ||
          b.pickedFighter.name.toLowerCase().includes(q);
        if (!matchUser) return false;
      }
      return true;
    });
  }, [bets, selectedFightId, userQuery]);

  return (
    <div className="velada-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <Flame className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-2xl tracking-wide text-white">
              {title}
            </h3>
            <p className="text-xs text-zinc-400">
              Transparencia total · Cada moneda apostada queda registrada al instante
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          LIVE FEED ({filteredBets.length})
        </span>
      </div>

      {showFilters && (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <select
              value={selectedFightId}
              onChange={(e) => setSelectedFightId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] py-2.5 pl-9 pr-3 text-xs font-semibold text-zinc-200 outline-none focus:border-amber-400"
            >
              <option value="ALL">Todos los combates de la noche</option>
              {fightsFilterList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Filtrar por usuario o peleador..."
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] py-2.5 pl-9 pr-3 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none focus:border-amber-400"
            />
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2.5">
        {filteredBets.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.05] bg-zinc-900/50 py-10 text-center text-sm text-zinc-400">
            No hay apuestas que coincidan con este filtro todavía. ¡Sé el primero en romper el mercado!
          </div>
        ) : (
          filteredBets.map((bet) => {
            const isRed = bet.pickedCorner === "RED";
            return (
              <div
                key={bet.id}
                className="rounded-2xl border border-white/[0.06] bg-[#0C0C12]/90 p-3.5 transition hover:border-white/15"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                    <span className="font-bold text-white">
                      {bet.user.displayName}
                    </span>
                    <RoleBadge role={bet.user.role} isVip={bet.user.isVip} />
                    <span className="text-zinc-400">apostó</span>
                    <span className="font-mono font-extrabold text-amber-300">
                      {formatVCoins(bet.amount)} VC
                    </span>
                    <span className="text-zinc-400">por</span>
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 font-bold",
                        isRed
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-blue-500/15 text-blue-300"
                      )}
                    >
                      {bet.pickedFighter.name}
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      @ {formatOdds(bet.oddsAtPlacement)}
                    </span>
                    {bet.methodPick && (
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                        {formatBetMethodPick(bet.methodPick)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {bet.status === "GANADA" && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-extrabold text-emerald-300">
                        +{formatVCoins(bet.payout ?? 0)} VC GANADA
                      </span>
                    )}
                    {bet.status === "PERDIDA" && (
                      <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                        FALLADA
                      </span>
                    )}
                    {bet.status === "REEMBOLSADA" && (
                      <span className="rounded-full bg-zinc-700/60 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                        EMPATE · DEVUELTA
                      </span>
                    )}
                    <span className="text-[11px] text-zinc-500">
                      {timeAgoEs(bet.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                  {bet.message ? (
                    <p className="flex items-center gap-1.5 text-xs italic text-zinc-300">
                      <MessageSquareQuote className="h-3.5 w-3.5 shrink-0 text-amber-400/80" />
                      &ldquo;{bet.message}&rdquo;
                    </p>
                  ) : (
                    <span />
                  )}

                  <Link
                    href={`/combates/${bet.fight.slug}`}
                    className="text-[11px] font-semibold text-zinc-500 hover:text-amber-400"
                  >
                    {bet.fight.redFighter.name} vs {bet.fight.blueFighter.name} →
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
