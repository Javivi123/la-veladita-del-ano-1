"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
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
    <div className="velada-card w-full max-w-sm rounded-3xl p-6 sm:p-7">
      <div className="text-center">
        <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">
          INICIAR SESIÓN
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Introduce tu usuario y contraseña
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
            autoComplete="username"
            placeholder="usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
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
            autoComplete="current-password"
            placeholder="••••••••"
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
          {isPending ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-zinc-400">
        ¿No tienes cuenta?{" "}
        <Link
          href="/registro"
          className="font-semibold text-amber-400 hover:underline"
        >
          Registrarse
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100dvh-8rem)] items-center justify-center px-4 py-10">
      <Suspense fallback={<div className="text-xs text-zinc-500">Cargando...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
