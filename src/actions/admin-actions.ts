"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { calculateFightOdds, calculateWinningPayout } from "@/lib/odds";
import type {
  FightOutcome,
  FightStatus,
  FinishMethod,
  Role,
} from "@prisma/client";

async function ensureAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    throw new Error("Permiso denegado: Se requiere rol ADMIN.");
  }
  return user;
}

export async function updateEventConfigAction(input: {
  eventName: string;
  subtitle: string;
  eventDateIso: string;
  location: string;
  roundsPerFight: number;
  restSeconds: number;
  roundDurationSeconds: number;
  rulesText: string;
  announcementBanner: string;
  streamUrl?: string;
  allowFighterSelfBet: boolean;
  initialVCoins: number;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await ensureAdmin();

    const parsedDate = new Date(input.eventDateIso);
    if (Number.isNaN(parsedDate.getTime())) {
      return { ok: false, error: "La fecha y hora del evento no es válida." };
    }

    await prisma.eventConfig.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        eventName: input.eventName.trim() || "La Veladita del Año 1",
        subtitle: input.subtitle.trim(),
        eventDate: parsedDate,
        location: input.location.trim() || "Casa de Guille",
        roundsPerFight: Math.max(1, Math.round(Number(input.roundsPerFight) || 4)),
        restSeconds: Math.max(10, Math.round(Number(input.restSeconds) || 45)),
        roundDurationSeconds: Math.max(
          30,
          Math.round(Number(input.roundDurationSeconds) || 120)
        ),
        rulesText: input.rulesText.trim(),
        announcementBanner: input.announcementBanner.trim(),
        streamUrl: input.streamUrl?.trim() || null,
        allowFighterSelfBet: Boolean(input.allowFighterSelfBet),
        initialVCoins: Math.max(100, Math.round(Number(input.initialVCoins) || 1000)),
      },
      update: {
        eventName: input.eventName.trim() || "La Veladita del Año 1",
        subtitle: input.subtitle.trim(),
        eventDate: parsedDate,
        location: input.location.trim() || "Casa de Guille",
        roundsPerFight: Math.max(1, Math.round(Number(input.roundsPerFight) || 4)),
        restSeconds: Math.max(10, Math.round(Number(input.restSeconds) || 45)),
        roundDurationSeconds: Math.max(
          30,
          Math.round(Number(input.roundDurationSeconds) || 120)
        ),
        rulesText: input.rulesText.trim(),
        announcementBanner: input.announcementBanner.trim(),
        streamUrl: input.streamUrl?.trim() || null,
        allowFighterSelfBet: Boolean(input.allowFighterSelfBet),
        initialVCoins: Math.max(100, Math.round(Number(input.initialVCoins) || 1000)),
      },
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/apuestas");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Error al guardar ajustes.",
    };
  }
}

export async function updateFightStatusAction(input: {
  fightId: string;
  status: FightStatus;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await ensureAdmin();

    const fight = await prisma.fight.update({
      where: { id: input.fightId },
      data: { status: input.status },
      select: { slug: true },
    });

    revalidatePath("/");
    revalidatePath("/apuestas");
    revalidatePath("/admin");
    revalidatePath("/panel-juez");
    revalidatePath("/panel-peleador");
    revalidatePath(`/combates/${fight.slug}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Error al actualizar estado.",
    };
  }
}

/**
 * Oficializa el ganador de un combate y liquida todas las apuestas pendientes
 * de forma ATÓMICA e IDEMPOTENTE (nunca paga dos veces).
 */
export async function settleFightAndPayoutAction(input: {
  fightId: string;
  winnerCorner: FightOutcome;
  winMethod: FinishMethod;
  officialSummary?: string;
}): Promise<{
  ok: boolean;
  error?: string;
  summary?: {
    totalPaidVCoins: number;
    winningBets: number;
    losingBets: number;
    refundedBets: number;
  };
}> {
  try {
    await ensureAdmin();

    const summary = await prisma.$transaction(async (tx) => {
      const fight = await tx.fight.findUnique({
        where: { id: input.fightId },
        include: {
          bets: true,
        },
      });

      if (!fight) {
        throw new Error("Combate no encontrado.");
      }

      if (fight.isSettled) {
        throw new Error(
          "Este combate ya fue oficializado y liquidado anteriormente (bloqueo idempotente activo)."
        );
      }

      const winnerId =
        input.winnerCorner === "RED"
          ? fight.redFighterId
          : input.winnerCorner === "BLUE"
          ? fight.blueFighterId
          : null;

      // Bloqueo atómico idempotente (CAS: isSettled = false -> true)
      const claim = await tx.fight.updateMany({
        where: { id: fight.id, isSettled: false },
        data: {
          status: "FINALIZADO",
          winnerCorner: input.winnerCorner,
          winnerId,
          winMethod: input.winMethod,
          officialSummary: input.officialSummary?.trim() || null,
          isSettled: true,
          settledAt: new Date(),
        },
      });

      if (claim.count === 0) {
        throw new Error("El combate ya fue liquidado por otra petición simultánea.");
      }

      // Calcular cuotas finales Parimutuel del combate sobre todas las apuestas realizadas
      let redPool = 0;
      let bluePool = 0;
      for (const b of fight.bets) {
        if (b.pickedCorner === "RED") redPool += b.amount;
        if (b.pickedCorner === "BLUE") bluePool += b.amount;
      }
      const finalOddsSummary = calculateFightOdds(redPool, bluePool);

      let totalPaidVCoins = 0;
      let winningBets = 0;
      let losingBets = 0;
      let refundedBets = 0;

      const pendingBets = fight.bets.filter((b) => b.status === "PENDIENTE");

      for (const bet of pendingBets) {
        const cornerFinalOdds =
          bet.pickedCorner === "RED"
            ? finalOddsSummary.redOdds
            : finalOddsSummary.blueOdds;

        if (input.winnerCorner === "DRAW") {
          // Empate: devolución íntegra del importe apostado
          await tx.bet.update({
            where: { id: bet.id },
            data: {
              status: "REEMBOLSADA",
              finalOdds: 1.0,
              methodHit: false,
              payout: bet.amount,
            },
          });
          await tx.user.update({
            where: { id: bet.userId },
            data: { balance: { increment: bet.amount } },
          });
          totalPaidVCoins += bet.amount;
          refundedBets += 1;
        } else if (bet.pickedCorner === input.winnerCorner) {
          const { payout, methodHit } = calculateWinningPayout({
            amount: bet.amount,
            finalOdds: cornerFinalOdds,
            methodPick: bet.methodPick,
            finishMethod: input.winMethod,
          });

          await tx.bet.update({
            where: { id: bet.id },
            data: {
              status: "GANADA",
              finalOdds: cornerFinalOdds,
              methodHit,
              payout,
            },
          });
          await tx.user.update({
            where: { id: bet.userId },
            data: { balance: { increment: payout } },
          });
          totalPaidVCoins += payout;
          winningBets += 1;
        } else {
          await tx.bet.update({
            where: { id: bet.id },
            data: {
              status: "PERDIDA",
              finalOdds: cornerFinalOdds,
              methodHit: false,
              payout: 0,
            },
          });
          losingBets += 1;
        }
      }

      return {
        fightSlug: fight.slug,
        totalPaidVCoins,
        winningBets,
        losingBets,
        refundedBets,
      };
    });

    revalidatePath("/");
    revalidatePath("/apuestas");
    revalidatePath("/ranking");
    revalidatePath("/perfil");
    revalidatePath("/panel-peleador");
    revalidatePath("/panel-juez");
    revalidatePath("/admin");
    revalidatePath(`/combates/${summary.fightSlug}`);

    return {
      ok: true,
      summary: {
        totalPaidVCoins: summary.totalPaidVCoins,
        winningBets: summary.winningBets,
        losingBets: summary.losingBets,
        refundedBets: summary.refundedBets,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Error al liquidar el combate.",
    };
  }
}

export async function adminUpdateUserAction(input: {
  targetUserId: string;
  role: Role;
  isVip: boolean;
  fighterId: string | null;
  newPassword?: string;
  balanceOverride?: number;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await ensureAdmin();

    const cleanFighterId =
      input.fighterId && input.fighterId !== "NONE" ? input.fighterId : null;

    // Si se vincula un fighterId que ya tenía otro usuario, desvinculamos primero al anterior
    if (cleanFighterId) {
      await prisma.user.updateMany({
        where: {
          fighterId: cleanFighterId,
          id: { not: input.targetUserId },
        },
        data: { fighterId: null },
      });
    }

    const data: {
      role: Role;
      isVip: boolean;
      fighterId: string | null;
      passwordHash?: string;
      balance?: number;
    } = {
      role: input.role,
      isVip: Boolean(input.isVip),
      fighterId: cleanFighterId,
    };

    if (input.newPassword && input.newPassword.trim().length > 0) {
      if (input.newPassword.trim().length < 4) {
        return {
          ok: false,
          error: "La nueva contraseña debe tener al menos 4 caracteres.",
        };
      }
      data.passwordHash = await hashPassword(input.newPassword.trim());
    }

    if (
      input.balanceOverride !== undefined &&
      Number.isFinite(Number(input.balanceOverride))
    ) {
      data.balance = Math.max(0, Math.round(Number(input.balanceOverride)));
    }

    await prisma.user.update({
      where: { id: input.targetUserId },
      data,
    });

    revalidatePath("/admin");
    revalidatePath("/ranking");
    revalidatePath("/panel-peleador");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "No se pudo actualizar el usuario.",
    };
  }
}

export async function adminUpdateFighterAction(input: {
  fighterId: string;
  name: string;
  nickname: string;
  photoUrl: string;
  weightKg: number;
  heightCm: number;
  reachCm: number;
  age: number;
  stance: string;
  style: string;
  cornerCoach: string;
  quote: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await ensureAdmin();

    if (input.photoUrl && input.photoUrl.length > 450_000) {
      return {
        ok: false,
        error: "La imagen subida es demasiado pesada.",
      };
    }

    await prisma.fighter.update({
      where: { id: input.fighterId },
      data: {
        name: input.name.trim() || "Peleador",
        nickname: input.nickname.trim() || "Sin Apodo",
        photoUrl: input.photoUrl.trim() || "/fighters/default-red.svg",
        weightKg: Math.round(Number(input.weightKg || 70) * 10) / 10,
        heightCm: Math.round(Number(input.heightCm || 175)),
        reachCm: Math.round(Number(input.reachCm || 176)),
        age: Math.round(Number(input.age || 16)),
        stance: input.stance.trim() || "Diestro",
        style: input.style.trim() || "Pegador",
        cornerCoach: input.cornerCoach.trim() || "Esquina Oficial",
        quote: input.quote.trim(),
      },
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/apuestas");
    revalidatePath("/panel-peleador");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el peleador.",
    };
  }
}

export async function adminUpdateFightOrderAction(input: {
  fightId: string;
  orderIndex: number;
  title: string;
  category: string;
  isMainEvent: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await ensureAdmin();

    const fight = await prisma.fight.update({
      where: { id: input.fightId },
      data: {
        orderIndex: Math.max(1, Math.round(Number(input.orderIndex) || 1)),
        title: input.title.trim(),
        category: input.category.trim(),
        isMainEvent: Boolean(input.isMainEvent),
      },
      select: { slug: true },
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/apuestas");
    revalidatePath(`/combates/${fight.slug}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el combate.",
    };
  }
}
