"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { getOrCreateEventConfig } from "@/lib/queries";

export async function registerAction(input: {
  username: string;
  displayName: string;
  password: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const cleanUsername = (input.username || "").trim().toLowerCase();
    const cleanDisplayName = (input.displayName || "").trim();
    const password = input.password || "";

    if (!/^[a-z0-9_.-]{3,20}$/.test(cleanUsername)) {
      return {
        ok: false,
        error:
          "El usuario debe tener entre 3 y 20 caracteres (letras, números, guiones o puntos, sin espacios).",
      };
    }

    if (cleanDisplayName.length < 2 || cleanDisplayName.length > 30) {
      return {
        ok: false,
        error: "El nombre visible debe tener entre 2 y 30 caracteres.",
      };
    }

    if (password.length < 4 || password.length > 64) {
      return {
        ok: false,
        error: "La contraseña debe tener al menos 4 caracteres.",
      };
    }

    const existing = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });

    if (existing) {
      return {
        ok: false,
        error: "Ese nombre de usuario ya está cogido. ¡Prueba otro apodo!",
      };
    }

    const config = await getOrCreateEventConfig();
    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        displayName: cleanDisplayName,
        passwordHash,
        role: "USER",
        balance: config.initialVCoins,
      },
    });

    await setSessionCookie({
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      fighterId: user.fighterId,
    });

    revalidatePath("/");
    revalidatePath("/ranking");
    revalidatePath("/perfil");

    return { ok: true };
  } catch (err) {
    console.error("registerAction error:", err);
    return {
      ok: false,
      error: "No se pudo completar el registro. Inténtalo de nuevo.",
    };
  }
}

export async function loginAction(input: {
  username: string;
  password: string;
}): Promise<{ ok: boolean; role?: string; error?: string }> {
  try {
    const cleanUsername = (input.username || "").trim().toLowerCase();
    const password = input.password || "";

    if (!cleanUsername || !password) {
      return { ok: false, error: "Introduce tu usuario y contraseña." };
    }

    const user = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });

    if (!user) {
      return { ok: false, error: "Usuario o contraseña incorrectos." };
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return { ok: false, error: "Usuario o contraseña incorrectos." };
    }

    await setSessionCookie({
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      fighterId: user.fighterId,
    });

    revalidatePath("/");
    return { ok: true, role: user.role };
  } catch (err) {
    console.error("loginAction error:", err);
    return { ok: false, error: "Error al iniciar sesión." };
  }
}

export async function logoutAction(): Promise<{ ok: boolean }> {
  await clearSessionCookie();
  revalidatePath("/");
  return { ok: true };
}
