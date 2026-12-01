"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function updateMyFighterProfileAction(input: {
  nickname: string;
  quote: string;
  weightKg: number;
  heightCm: number;
  reachCm: number;
  age: number;
  stance: string;
  style: string;
  cornerCoach: string;
  photoUrl?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user || user.role !== "FIGHTER" || !user.fighterId) {
    return {
      ok: false,
      error: "Solo los peleadores oficiales pueden editar su ficha de rincón.",
    };
  }

  const nickname = (input.nickname || "").trim().slice(0, 45);
  const quote = (input.quote || "").trim().slice(0, 220);
  const stance = (input.stance || "Diestro").trim().slice(0, 30);
  const style = (input.style || "Pegador").trim().slice(0, 45);
  const cornerCoach = (input.cornerCoach || "").trim().slice(0, 60);

  const weightKg = Number(input.weightKg);
  const heightCm = Math.round(Number(input.heightCm));
  const reachCm = Math.round(Number(input.reachCm));
  const age = Math.round(Number(input.age));

  if (!nickname) {
    return { ok: false, error: "El apodo de combate no puede estar vacío." };
  }
  if (!Number.isFinite(weightKg) || weightKg < 35 || weightKg > 160) {
    return { ok: false, error: "Introduce un peso válido en kg (35 - 160)." };
  }
  if (!Number.isFinite(heightCm) || heightCm < 130 || heightCm > 230) {
    return { ok: false, error: "Introduce una altura válida en cm (130 - 230)." };
  }
  if (!Number.isFinite(reachCm) || reachCm < 130 || reachCm > 245) {
    return { ok: false, error: "Introduce un alcance válido en cm (130 - 245)." };
  }

  const updateData: {
    nickname: string;
    quote: string;
    weightKg: number;
    heightCm: number;
    reachCm: number;
    age: number;
    stance: string;
    style: string;
    cornerCoach: string;
    photoUrl?: string;
  } = {
    nickname,
    quote,
    weightKg: Math.round(weightKg * 10) / 10,
    heightCm,
    reachCm,
    age: Number.isFinite(age) && age >= 12 && age <= 99 ? age : 16,
    stance,
    style,
    cornerCoach,
  };

  if (input.photoUrl && input.photoUrl.trim().length > 0) {
    if (input.photoUrl.length > 450_000) {
      return {
        ok: false,
        error: "La imagen es demasiado pesada. Usa una foto más ligera.",
      };
    }
    updateData.photoUrl = input.photoUrl.trim();
  }

  try {
    await prisma.fighter.update({
      where: { id: user.fighterId },
      data: updateData,
    });

    revalidatePath("/");
    revalidatePath("/panel-peleador");
    revalidatePath("/apuestas");
    return { ok: true };
  } catch (err) {
    console.error("updateMyFighterProfileAction error:", err);
    return { ok: false, error: "No se pudo actualizar tu ficha." };
  }
}
