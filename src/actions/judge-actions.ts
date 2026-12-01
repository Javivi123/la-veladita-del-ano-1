"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import type { FightOutcome, FinishMethod } from "@prisma/client";

function clampRoundScore(val: number): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return 10;
  return Math.min(10, Math.max(6, n));
}

export async function saveJudgeScorecardAction(input: {
  fightId: string;
  r1Red: number;
  r1Blue: number;
  r2Red: number;
  r2Blue: number;
  r3Red: number;
  r3Blue: number;
  r4Red: number;
  r4Blue: number;
  winnerPick: FightOutcome;
  methodPick: FinishMethod;
  verdictText: string;
  bestMoment?: string;
  isPublished: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "JUDGE" && user.role !== "ADMIN")) {
    return {
      ok: false,
      error: "Acceso restringido a los Jueces Oficiales de La Veladita.",
    };
  }

  const r1Red = clampRoundScore(input.r1Red);
  const r1Blue = clampRoundScore(input.r1Blue);
  const r2Red = clampRoundScore(input.r2Red);
  const r2Blue = clampRoundScore(input.r2Blue);
  const r3Red = clampRoundScore(input.r3Red);
  const r3Blue = clampRoundScore(input.r3Blue);
  const r4Red = clampRoundScore(input.r4Red);
  const r4Blue = clampRoundScore(input.r4Blue);

  const totalRed = r1Red + r2Red + r3Red + r4Red;
  const totalBlue = r1Blue + r2Blue + r3Blue + r4Blue;

  const verdictText = (input.verdictText || "").trim().slice(0, 1200);
  const bestMoment = input.bestMoment
    ? input.bestMoment.trim().slice(0, 180)
    : null;

  if (input.isPublished && verdictText.length < 5) {
    return {
      ok: false,
      error:
        "Escribe al menos un breve análisis o comentario en el veredicto antes de publicar la tarjeta oficial.",
    };
  }

  try {
    const fight = await prisma.fight.findUnique({
      where: { id: input.fightId },
      select: { id: true, slug: true },
    });

    if (!fight) {
      return { ok: false, error: "Combate no encontrado." };
    }

    await prisma.judgeScorecard.upsert({
      where: {
        fightId_judgeId: {
          fightId: fight.id,
          judgeId: user.id,
        },
      },
      create: {
        fightId: fight.id,
        judgeId: user.id,
        r1Red,
        r1Blue,
        r2Red,
        r2Blue,
        r3Red,
        r3Blue,
        r4Red,
        r4Blue,
        totalRed,
        totalBlue,
        winnerPick: input.winnerPick,
        methodPick: input.methodPick,
        verdictText,
        bestMoment,
        isPublished: Boolean(input.isPublished),
      },
      update: {
        r1Red,
        r1Blue,
        r2Red,
        r2Blue,
        r3Red,
        r3Blue,
        r4Red,
        r4Blue,
        totalRed,
        totalBlue,
        winnerPick: input.winnerPick,
        methodPick: input.methodPick,
        verdictText,
        bestMoment,
        isPublished: Boolean(input.isPublished),
      },
    });

    revalidatePath("/panel-juez");
    revalidatePath("/admin");
    revalidatePath(`/combates/${fight.slug}`);
    revalidatePath("/");

    return { ok: true };
  } catch (err) {
    console.error("saveJudgeScorecardAction error:", err);
    return { ok: false, error: "Error al guardar la tarjeta de puntuación." };
  }
}
