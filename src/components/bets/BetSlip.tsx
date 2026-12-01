"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import { placeBetAction } from "@/actions/bet-actions";
import { estimateProjectedReturn } from "@/lib/odds";
import { cn, formatOdds, formatVCoins } from "@/lib/utils";
import { fireVeladitaConfetti } from "@/components/ui/ConfettiCelebration";

export interface BetSlipFightInfo {
  id: string;
  slug: string;
  title: string;
  status: string;
  redFighter: { id: string; name: string; nickname: string };
  blueFighter: { id: string; name: string; nickname: string };
  stats: {
    redPool: number;
    bluePool: number;
    redOdds: number;
    blueOdds: number;
  };
}

interface BetSlipProps {
  fight: BetSlipFightInfo;
  userBalance: number | null;
  userFighterId?: string | null;
  allowFighterSelfBet?: boolean;
  defaultCorner?: "RED" | "BLUE";
  onSuccess?: () => void;
  compact?: boolean;
}

const QUICK_AMOUNTS = [5, 10, 20, 50];

export function BetSlip({
  fight,
  userBalance,
  userFighterId = null,
  allowFighterSelfBet = false,
  defaultCorner = "RED",
  onSuccess,
  compact = false,
}: BetSlipProps) {
  const router = useRouter();
  const [selectedCorner, setSelectedCorner] =
    useState<"RED" | "BLUE">(defaultCorner);
  const [amount, setAmount] = useState<number>(10);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isOwnFight =
    Boolean(userFighterId) &&
    (userFighterId === fight.redFighter.id ||
      userFighterId === fight.blueFighter.id);

  const isBlockedFighterBet =
    isOwnFight &&
    (!allowFighterSelfBet ||
      (selectedCorner === "RED" && fight.redFighter.id !== userFighterId) ||
      (selectedCorner === "BLUE" && fight.blueFighter.id !== userFighterId));

  const isOpen = fight.status === "APUESTAS_ABIERTAS";
  const selectedFighter =
    selectedCorner === "RED" ? fight.redFighter : fight.blueFighter;

  const projection = estimateProjectedReturn({
    redPool: fight.stats.redPool,
    bluePool: fight.stats.bluePool,
    corner: selectedCorner,
    amount: amount || 0,
    hasMethodPick: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const res = await placeBetAction({
        fightId: fight.id,
        corner: selectedCorner,
        amount,
      });

      if (!res.ok) {
        setError(res.error || "No se pudo confirmar la apuesta.");
        return;
      }

      fireVeladitaConfetti();
      setSuccessMsg(
        `Apuesta registrada: ${formatVCoins(amount)} PTS a ${
          selectedFighter.name
        } (${formatOdds(res.oddsLocked ?? projection.projectedOdds)})`
      );
      router.refresh();
      if (onSuccess) {
        setTimeout(() => onSuccess(), 950);
      }
    });
  };

  return (
    <div
      className={cn(
        "velada-card rounded-2xl border border-white/10",
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
      )}
    >
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div>
          <h3 className="font-display text-xl tracking-wide text-white sm:text-2xl">
            CUPÓN DE APUESTA
          </h3>
          <p className="text-xs text-zinc-400">{fight.title}</p>
        </div>

        {userBalance !== null && (
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
            Saldo: {formatVCoins(userBalance)} PTS
          </span>
        )}
      </div>

      {!isOpen ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-zinc-300">
          <Lock className="h-4 w-4 shrink-0 text-rose-400" />
          <span>
            {fight.status === "EN_DIRECTO"
              ? "Combate en directo · Mercado cerrado."
              : fight.status === "FINALIZADO"
              ? "Combate finalizado."
              : "Mercado próximamente."}
          </span>
        </div>
      ) : userBalance === null ? (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
          <p className="text-sm font-semibold text-white">
            Inicia sesión para realizar tu pronóstico
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Registro instantáneo con 100 PTS de banca inicial.
          </p>
          <div className="mt-3.5 flex items-center justify-center gap-2">
            <Link
              href="/registro"
              className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300"
            >
              Crear Cuenta
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06]"
            >
              Entrar
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Selección de Esquina */}
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setSelectedCorner("RED")}
              className={cn(
                "rounded-xl border p-3 text-left transition",
                selectedCorner === "RED"
                  ? "border-rose-500 bg-rose-500/15"
                  : "border-white/10 bg-black/30 hover:border-white/20"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  Roja
                </span>
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {formatOdds(fight.stats.redOdds)}
                </span>
              </div>
              <div className="font-display mt-1 truncate text-xl text-white sm:text-2xl">
                {fight.redFighter.name.toUpperCase()}
              </div>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setSelectedCorner("BLUE")}
              className={cn(
                "rounded-xl border p-3 text-left transition",
                selectedCorner === "BLUE"
                  ? "border-blue-500 bg-blue-500/15"
                  : "border-white/10 bg-black/30 hover:border-white/20"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  Azul
                </span>
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {formatOdds(fight.stats.blueOdds)}
                </span>
              </div>
              <div className="font-display mt-1 truncate text-xl text-white sm:text-2xl">
                {fight.blueFighter.name.toUpperCase()}
              </div>
            </motion.button>
          </div>

          {isOwnFight && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              {!allowFighterSelfBet
                ? "No puedes apostar en tu propio combate."
                : "Solo puedes apostar a favor de tu propia esquina."}
            </p>
          )}

          {/* Importe Rápido + Input */}
          <div>
            <div className="grid grid-cols-5 gap-1.5">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={userBalance < preset}
                  onClick={() => setAmount(preset)}
                  className={cn(
                    "rounded-lg border py-2 font-mono text-xs font-bold transition",
                    amount === preset
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-white/10 bg-black/30 text-zinc-300 hover:bg-white/[0.06] disabled:opacity-30"
                  )}
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                disabled={userBalance < 1}
                onClick={() => setAmount(userBalance)}
                className={cn(
                  "rounded-lg border py-2 text-xs font-bold transition",
                  amount === userBalance && userBalance > 0
                    ? "border-rose-500 bg-rose-500/20 text-rose-200"
                    : "border-white/10 bg-black/30 text-zinc-300 hover:bg-white/[0.06] disabled:opacity-30"
                )}
              >
                Todo
              </button>
            </div>

            <div className="relative mt-2">
              <input
                type="number"
                min={1}
                max={Math.max(1, userBalance)}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2.5 pr-16 font-mono text-sm font-bold text-white outline-none transition focus:border-amber-400"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-zinc-400">
                PTS
              </span>
            </div>
          </div>

          {/* Retorno Potencial */}
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5">
            <div className="text-xs text-zinc-300">
              <span>Retorno potencial </span>
              <span className="font-mono text-zinc-400">
                (@{formatOdds(projection.projectedOdds)})
              </span>
            </div>
            <span className="font-mono text-base font-extrabold text-emerald-400">
              {formatVCoins(projection.baseReturn)} PTS
            </span>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              {successMsg}
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            type="submit"
            disabled={
              isPending ||
              isBlockedFighterBet ||
              amount < 1 ||
              amount > userBalance
            }
            className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            {isPending
              ? "Confirmando..."
              : `Apostar ${formatVCoins(amount)} PTS a ${selectedFighter.name}`}
          </motion.button>
        </form>
      )}
    </div>
  );
}
