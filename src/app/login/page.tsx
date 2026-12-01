"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LogIn, Swords } from "lucide-react";
import { loginAction } from "@/actions/auth-actions";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await loginAction({ username, password });
      if (!res.ok) {
        setError(res.error || "Credenciales incorrectas.");
        return;
      }

      if (redirectTo && redirectTo.startsWith("/")) {
        router.push(redirectTo);
      } else if (res.role === "ADMIN") {
        router.push("/admin");
      } else if (res.role === "JUDGE") {
        router.push("/panel-juez");
      } else if (res.role === "FIGHTER") {
        router.push("/panel-peleador");
      } else {
        router.push("/");
      }
      router.refresh();
    });
  };

  return (
    <div className="velada-card w-full max-w-md rounded-3xl p-6 sm:p-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/15 text-amber-400">
          <Swords className="h-6 w-6" />
        </div>
        <h1 className="font-display mt-3 text-4xl tracking-wide text-white">
          ENTRAR AL RING
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Accede con tu usuario/apodo y contraseña de La Veladita I
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">
            Usuario / Apodo
          </label>
          <input
            type="text"
            required
            autoComplete="username"
            placeholder="Ej: guille, loren, juez1..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">
            Contraseña
          </label>
          <input
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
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
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3.5 text-sm font-extrabold uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
        >
          <LogIn className="h-4 w-4" />
          {isPending ? "Entrando..." : "Iniciar Sesión"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-zinc-400">
        ¿Aún no tienes cuenta para apostar?{" "}
        <Link
          href="/registro"
          className="font-bold text-emerald-400 hover:underline"
        >
          Créala en 10 segundos (+1.000 V-Coins)
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100dvh-8rem)] items-center justify-center px-4 py-10">
      <Suspense fallback={<div className="text-sm text-zinc-400">Cargando...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
