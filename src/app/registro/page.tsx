"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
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
      <div className="velada-card w-full max-w-sm rounded-3xl p-6 sm:p-7">
        <div className="text-center">
          <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">
            CREAR CUENTA
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Recibes 100 PTS iniciales al instante
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Usuario
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              placeholder="tu_usuario"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))
              }
              className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Nombre visible
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={30}
              placeholder="Tu nombre"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={4}
              placeholder="Mínimo 4 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 p-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-amber-400 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50 sm:text-sm"
          >
            {isPending ? "Creando..." : "Registrarse"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-amber-400 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
