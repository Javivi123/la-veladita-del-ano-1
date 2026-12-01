"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { calculateFightOdds } from "@/lib/odds";
import type { BetMethodPick, FightOutcome } from "@prisma/client";

export async function placeBetAction(input: {
  fightId: string;
  corner: "RED" | "BLUE";
  amount: number;
  methodPick?: "KO_TKO" | "DECISION" | null;
  message?: string | null;
}): Promise<{
  ok: boolean;
  error?: string;
  newBalance?: number;
  oddsLocked?: number;
}> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      error: "Debes iniciar sesión o registrarte (10 seg) para apostar tus V-Coins.",
    };
  }

  const amount = Math.floor(Number(input.amount));
  if (!Number.isFinite(amount) || amount < 10) {
    return {
      ok: false,
      error: "La apuesta mínima es de 10 V-Coins.",
    };
  }

  if (input.corner !== "RED" && input.corner !== "BLUE") {
    return { ok: false, error: "Debes elegir Esquina Roja o Esquina Azul." };
  }

  const cleanMethod: BetMethodPick | null =
    input.methodPick === "KO_TKO" || input.methodPick === "DECISION"
      ? input.methodPick
      : null;

  const cleanMessage = input.message
    ? input.message.trim().slice(0, 110)
    : null;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const [user, fight, config] = await Promise.all([
        tx.user.findUnique({ where: { id: session.userId } }),
        tx.fight.findUnique({
          where: { id: input.fightId },
          include: {
            bets: {
              select: { pickedCorner: true, amount: true },
            },
          },
        }),
        tx.eventConfig.findUnique({ where: { id: "singleton" } }),
      ]);

      if (!user) {
        throw new Error("Tu sesión ha caducado. Vuelve a entrar.");
      }

      if (!fight) {
        throw new Error("El combate seleccionado no existe.");
      }

      if (fight.status !== "APUESTAS_ABIERTAS") {
        throw new Error(
          fight.status === "EN_DIRECTO"
            ? "¡Campanazo! El combate está EN DIRECTO y las apuestas están cerradas."
            : fight.status === "FINALIZADO"
            ? "Este combate ya ha finalizado."
            : "Las apuestas de este combate aún no están abiertas."
        );
      }

      const pickedFighterId =
        input.corner === "RED" ? fight.redFighterId : fight.blueFighterId;

      // Restricción de deportividad para PELEADORES en su propio combate
      const isOwnFight =
        Boolean(user.fighterId) &&
        (user.fighterId === fight.redFighterId ||
          user.fighterId === fight.blueFighterId);

      if (isOwnFight) {
        const allowSelf = config?.allowFighterSelfBet ?? false;
        if (!allowSelf) {
          throw new Error(
            "Juego limpio: Como peleador oficial de este combate, tienes bloqueado apostar en tu propia pelea."
          );
        }
        if (pickedFighterId !== user.fighterId) {
          throw new Error(
            "¡Deportividad ante todo! Un peleador nunca puede apostar en contra de sí mismo."
          );
        }
      }

      if (user.balance < amount) {
        throw new Error(
          `Saldo insuficiente. Tienes ${user.balance} V-Coins disponibles.`
        );
      }

      // Descuento atómico a prueba de doble click en móvil
      const deducted = await tx.user.updateMany({
        where: {
          id: user.id,
          balance: { gte: amount },
        },
        data: {
          balance: { decrement: amount },
        },
      });

      if (deducted.count === 0) {
        throw new Error("Saldo insuficiente para completar el boleto.");
      }

      // Calcular pool actualizado y cuota Parimutuel en el momento de apostar
      let redPool = 0;
      let bluePool = 0;
      for (const b of fight.bets) {
        if (b.pickedCorner === "RED") redPool += b.amount;
        if (b.pickedCorner === "BLUE") bluePool += b.amount;
      }
      if (input.corner === "RED") redPool += amount;
      else bluePool += amount;

      const oddsSummary = calculateFightOdds(redPool, bluePool);
      const oddsAtPlacement =
        input.corner === "RED" ? oddsSummary.redOdds : oddsSummary.blueOdds;

      await tx.bet.create({
        data: {
          userId: user.id,
          fightId: fight.id,
          pickedCorner: input.corner as FightOutcome,
          pickedFighterId,
          amount,
          methodPick: cleanMethod,
          oddsAtPlacement,
          message: cleanMessage || null,
        },
      });

      return {
        fightSlug: fight.slug,
        newBalance: user.balance - amount,
        oddsLocked: oddsAtPlacement,
      };
    });

    revalidatePath("/");
    revalidatePath("/apuestas");
    revalidatePath("/ranking");
    revalidatePath("/perfil");
    revalidatePath("/panel-peleador");
    revalidatePath(`/combates/${result.fightSlug}`);

    return {
      ok: true,
      newBalance: result.newBalance,
      oddsLocked: result.oddsLocked,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "No se pudo registrar la apuesta.";
    return { ok: false, error: message };
  }
}
