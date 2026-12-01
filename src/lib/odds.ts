import type { BetMethodPick, FinishMethod } from "@prisma/client";

export const BASE_ODDS = 1.9;
export const MIN_ODDS = 1.1;
export const MAX_ODDS = 10.0;
export const HOUSE_FACTOR = 0.95;
export const VIRTUAL_LIQUIDITY_PER_CORNER = 250;
export const METHOD_BONUS_MULTIPLIER = 0.25;

export interface FightOddsSummary {
  redPool: number;
  bluePool: number;
  totalPool: number;
  redOdds: number;
  blueOdds: number;
  redPercent: number;
  bluePercent: number;
}

export function clampOdds(raw: number): number {
  const clamped = Math.min(MAX_ODDS, Math.max(MIN_ODDS, raw));
  return Math.round(clamped * 100) / 100;
}

/**
 * Calcula las cuotas dinámicas Parimutuel de un combate.
 * - Si no hay apuestas en ningún lado (o están 50/50), devuelve 1.90x vs 1.90x.
 * - Aplica liquidez virtual suave por esquina para evitar divisiones por cero y saltos bruscos,
 *   acotando siempre entre 1.10x y 10.00x.
 */
export function calculateFightOdds(redPool: number, bluePool: number): FightOddsSummary {
  const safeRed = Math.max(0, redPool);
  const safeBlue = Math.max(0, bluePool);
  const totalPool = safeRed + safeBlue;

  if (totalPool === 0) {
    return {
      redPool: 0,
      bluePool: 0,
      totalPool: 0,
      redOdds: BASE_ODDS,
      blueOdds: BASE_ODDS,
      redPercent: 50,
      bluePercent: 50,
    };
  }

  const effectiveRed = safeRed + VIRTUAL_LIQUIDITY_PER_CORNER;
  const effectiveBlue = safeBlue + VIRTUAL_LIQUIDITY_PER_CORNER;
  const effectiveTotal = effectiveRed + effectiveBlue;

  const redOdds = clampOdds((effectiveTotal * HOUSE_FACTOR) / effectiveRed);
  const blueOdds = clampOdds((effectiveTotal * HOUSE_FACTOR) / effectiveBlue);

  const redPercent = Math.round((safeRed / totalPool) * 100);
  const bluePercent = 100 - redPercent;

  return {
    redPool: safeRed,
    bluePool: safeBlue,
    totalPool,
    redOdds,
    blueOdds,
    redPercent,
    bluePercent,
  };
}

/**
 * Estima la cuota proyectada tras añadir una nueva apuesta al pool Parimutuel.
 */
export function estimateProjectedReturn(params: {
  redPool: number;
  bluePool: number;
  corner: "RED" | "BLUE";
  amount: number;
  hasMethodPick: boolean;
}): {
  projectedOdds: number;
  baseReturn: number;
  methodBonus: number;
  maxEstimatedReturn: number;
  netProfitBase: number;
} {
  const { redPool, bluePool, corner, amount, hasMethodPick } = params;
  const safeAmount = Math.max(0, Math.floor(amount));
  const nextRed = corner === "RED" ? redPool + safeAmount : redPool;
  const nextBlue = corner === "BLUE" ? bluePool + safeAmount : bluePool;

  const nextSummary = calculateFightOdds(nextRed, nextBlue);
  const projectedOdds = corner === "RED" ? nextSummary.redOdds : nextSummary.blueOdds;
  const baseReturn = Math.round(safeAmount * projectedOdds);
  const methodBonus = hasMethodPick ? Math.round(safeAmount * METHOD_BONUS_MULTIPLIER) : 0;

  return {
    projectedOdds,
    baseReturn,
    methodBonus,
    maxEstimatedReturn: baseReturn + methodBonus,
    netProfitBase: Math.max(0, baseReturn - safeAmount),
  };
}

export function doesMethodMatch(
  finishMethod: FinishMethod | null | undefined,
  methodPick: BetMethodPick | null | undefined
): boolean {
  if (!finishMethod || !methodPick) return false;
  if (methodPick === "KO_TKO") {
    return finishMethod === "KO_TKO" || finishMethod === "ABANDONO";
  }
  if (methodPick === "DECISION") {
    return (
      finishMethod === "DECISION_UNANIME" ||
      finishMethod === "DECISION_DIVIDIDA" ||
      finishMethod === "DECISION_MAYORITARIA"
    );
  }
  return false;
}

export function calculateWinningPayout(params: {
  amount: number;
  finalOdds: number;
  methodPick: BetMethodPick | null;
  finishMethod: FinishMethod | null;
}): { payout: number; methodHit: boolean } {
  const { amount, finalOdds, methodPick, finishMethod } = params;
  const base = Math.round(amount * finalOdds);
  const methodHit = doesMethodMatch(finishMethod, methodPick);
  const bonus = methodHit ? Math.round(amount * METHOD_BONUS_MULTIPLIER) : 0;
  return {
    payout: base + bonus,
    methodHit,
  };
}
