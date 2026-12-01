"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Flame,
  Lock,
  MessageSquarePlus,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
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

const QUICK_AMOUNTS = [50, 100, 250, 500];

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
  const [selectedCorner, setSelectedCorner] = useState<"RED" | "BLUE">(defaultCorner);
  const [amount, setAmount] = useState<number>(100);
  const [methodPick, setMethodPick] = useState<"KO_TKO" | "DECISION" | null>(null);
  const [message, setMessage] = useState<string>("");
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
    hasMethodPick: Boolean(methodPick),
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
        methodPick,
        message: message.trim() || null,
      });

      if (!res.ok) {
        setError(res.error || "No se pudo confirmar la apuesta.");
        return;
      }

      fireVeladitaConfetti();
      setSuccessMsg(
        `¡Boleto sellado! ${formatVCoins(amount)} VC por ${selectedFighter.name} @ ${formatOdds(
          res.oddsLocked ?? projection.projectedOdds
        )}`
      );
      setMessage("");
      router.refresh();
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1100);
      }
    });
  };

  return (
    <div
      className={cn(
        "velada-card rounded-2xl border border-white/10",
        compact ? "p-4" : "p-5 sm:p-6"
      )}
    >
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">
              BOLETO OFICIAL DE APUESTA
            </h3>
            <p className="text-[11px] text-zinc-400">{fight.title}</p>
          </div>
        </div>

        {userBalance !== null && (
          <div className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300">
            Saldo: <span className="font-mono">{formatVCoins(userBalance)} VC</span>
          </div>
        )}
      </div>

      {!isOpen ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-zinc-700/70 bg-zinc-900/70 p-4 text-sm text-zinc-300">
          <Lock className="h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <p className="font-bold text-white">
              {fight.status === "EN_DIRECTO"
                ? "Combate EN DIRECTO · Apuestas bloqueadas"
                : fight.status === "FINALIZADO"
                ? "Combate FINALIZADO · Mercado liquidado"
                : "Apuestas próximamente"}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Las cuotas quedan congeladas desde que suena la campana.
            </p>
          </div>
        </div>
      ) : userBalance === null ? (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
          <Coins className="mx-auto h-7 w-7 text-amber-400" />
          <p className="mt-2 text-sm font-bold text-white">
            ¡Entra y recibe 1.000 V-Coins gratis al instante!
          </p>
          <p className="mt-1 text-xs text-zinc-300">
            Sin email ni verificaciones. Elige tu apodo en 10 segundos y sella tu boleto.
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Link
              href="/registro"
              className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold uppercase text-zinc-950 transition hover:brightness-110"
            >
              Crear Cuenta (10s)
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10"
            >
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* 1. Selección de Ganador */}
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              1. Elige tu ganador
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedCorner("RED")}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  selectedCorner === "RED"
                    ? "border-rose-500 bg-rose-600/20 shadow-[0_0_20px_rgba(225,29,72,0.22)]"
                    : "border-white/10 bg-zinc-900/70 hover:border-rose-500/40"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400">
                    ESQUINA ROJA
                  </span>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-xs font-extrabold text-emerald-300">
                    {formatOdds(fight.stats.redOdds)}
                  </span>
                </div>
                <div className="font-display mt-1 text-2xl leading-none text-white">
                  {fight.redFighter.name.toUpperCase()}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-zinc-400">
                  &ldquo;{fight.redFighter.nickname}&rdquo;
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedCorner("BLUE")}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  selectedCorner === "BLUE"
                    ? "border-blue-500 bg-blue-600/20 shadow-[0_0_20px_rgba(59,130,246,0.22)]"
                    : "border-white/10 bg-zinc-900/70 hover:border-blue-500/40"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-400">
                    ESQUINA AZUL
                  </span>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-xs font-extrabold text-emerald-300">
                    {formatOdds(fight.stats.blueOdds)}
                  </span>
                </div>
                <div className="font-display mt-1 text-2xl leading-none text-white">
                  {fight.blueFighter.name.toUpperCase()}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-zinc-400">
                  &ldquo;{fight.blueFighter.nickname}&rdquo;
                </div>
              </button>
            </div>
          </div>

          {/* Aviso de restricción a Peleador en su propio combate */}
          {isOwnFight && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
              <Swords className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                {!allowFighterSelfBet
                  ? "Eres protagonista de este combate: por normativa de deportividad no puedes apostar en tu propia pelea (¡sí en el resto de la cartelera!)."
                  : "Como peleador de este combate solo tienes permitido apostar a favor de tu propia victoria."}
              </span>
            </div>
          )}

          {/* 2. Importe rápido + Manual */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <span>2. Importe (V-Coins)</span>
              <span className="text-zinc-500">Mín. 10 VC</span>
            </div>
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
                      : "border-white/10 bg-zinc-900/80 text-zinc-300 hover:bg-white/10 disabled:opacity-35"
                  )}
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                disabled={userBalance < 10}
                onClick={() => setAmount(userBalance)}
                className={cn(
                  "rounded-lg border py-2 text-xs font-extrabold uppercase transition",
                  amount === userBalance && userBalance > 0
                    ? "border-rose-500 bg-rose-600/25 text-rose-200"
                    : "border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-35"
                )}
              >
                ALL-IN
              </button>
            </div>

            <div className="relative mt-2">
              <input
                type="number"
                min={10}
                max={Math.max(10, userBalance)}
                step={10}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 pr-20 font-mono text-sm font-bold text-white outline-none transition focus:border-amber-400"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-400">
                V-COINS
              </span>
            </div>
          </div>

          {/* 3. Apuesta Secundaria de Método (Opcional) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                3. Método de Victoria (Opcional · Boost +0.25x)
              </span>
              {methodPick && (
                <button
                  type="button"
                  onClick={() => setMethodPick(null)}
                  className="text-[11px] font-semibold text-zinc-400 underline hover:text-white"
                >
                  Quitar
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setMethodPick((prev) => (prev === "KO_TKO" ? null : "KO_TKO"))
                }
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition",
                  methodPick === "KO_TKO"
                    ? "border-amber-400 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-zinc-900/70 text-zinc-300 hover:border-white/25"
                )}
              >
                <Flame className="h-3.5 w-3.5 text-rose-400" />
                KO / TKO
              </button>
              <button
                type="button"
                onClick={() =>
                  setMethodPick((prev) =>
                    prev === "DECISION" ? null : "DECISION"
                  )
                }
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition",
                  methodPick === "DECISION"
                    ? "border-amber-400 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-zinc-900/70 text-zinc-300 hover:border-white/25"
                )}
              >
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                Decisión Jueces
              </button>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">
              Si tu peleador gana cobras la cuota Parimutuel; si además clavas el método sumas <strong className="text-emerald-400">+25% extra</strong>.
            </p>
          </div>

          {/* 4. Pique / Mensaje Público Opcional */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <MessageSquarePlus className="h-3.5 w-3.5 text-amber-400" />
              Mensaje para el Muro y el Vestuario (Opcional)
            </label>
            <input
              type="text"
              maxLength={110}
              placeholder={`Ej: ¡Vamos ${selectedFighter.name}, no falla en Casa de Guille!`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none transition focus:border-amber-400/70"
            />
          </div>

          {/* Resumen de Retorno Estimado */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/25 p-3.5">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>Cuota dinámica estimada:</span>
              <span className="font-mono font-bold text-emerald-400">
                {formatOdds(projection.projectedOdds)}
              </span>
            </div>
            {methodPick && (
              <div className="mt-1 flex items-center justify-between text-xs text-amber-300">
                <span>Bonus si gana por {methodPick === "KO_TKO" ? "KO/TKO" : "Decisión"}:</span>
                <span className="font-mono font-bold">
                  +{formatVCoins(projection.methodBonus)} VC
                </span>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between border-t border-white/10 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Retorno Estimado:
              </span>
              <span className="font-mono text-lg font-extrabold text-emerald-400">
                {formatVCoins(projection.maxEstimatedReturn)} V-Coins
              </span>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-xs font-medium text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={
              isPending ||
              isBlockedFighterBet ||
              amount < 10 ||
              amount > userBalance
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3.5 text-sm font-extrabold uppercase tracking-wider text-zinc-950 shadow-[0_0_25px_rgba(16,185,129,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Coins className="h-4 w-4" />
            {isPending
              ? "Sellando boleto..."
              : `Confirmar Apuesta · ${formatVCoins(amount)} VC`}
          </button>
        </form>
      )}
    </div>
  );
}
