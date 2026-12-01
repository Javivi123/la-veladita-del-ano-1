"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Coins, Sparkles } from "lucide-react";
import { registerAction } from "@/actions/auth-actions";
import { fireVeladitaConfetti } from "@/components/ui/ConfettiCelebration";

export default function RegistroPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await registerAction({
        username,
        displayName: displayName || username,
        password,
      });

      if (!res.ok) {
        setError(res.error || "No se pudo crear la cuenta.");
        return;
      }

      fireVeladitaConfetti();
      router.push("/");
      router.refresh();
    });
  };

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] items-center justify-center px-4 py-10">
      <div className="velada-card-gold w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
            <Coins className="h-4 w-4 text-amber-400" />
            BONO DE BIENVENIDA: 1.000 V-COINS GRATIS
          </div>
          <h1 className="font-display mt-3 text-4xl tracking-wide text-white">
            REGISTRO EXPRÉS EN 10s
          </h1>
          <p className="mt-1 text-xs text-zinc-300">
            Sin correo electrónico ni esperas. Elige tu apodo para que tus amigos te vean en el ranking y en el muro.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Usuario único (sin espacios)
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              placeholder="Ej: pablo_ko"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))
              }
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Nombre visible en el Muro y Ranking
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={30}
              placeholder="Ej: Pablo"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Contraseña (mín. 4 caracteres)
            </label>
            <input
              type="password"
              required
              minLength={4}
              placeholder="Elige una clave fácil de recordar"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3.5 text-sm font-extrabold uppercase tracking-wider text-zinc-950 shadow-[0_0_25px_rgba(16,185,129,0.3)] transition hover:brightness-110 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {isPending ? "Creando cuenta..." : "Entrar y Recibir 1.000 V-Coins"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          ¿Ya tienes usuario creado (o eres Peleador / Juez)?{" "}
          <Link href="/login" className="font-bold text-amber-400 hover:underline">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
