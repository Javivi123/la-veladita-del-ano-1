import { redirect } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Coins,
  Swords,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateEventConfig } from "@/lib/queries";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { ConfettiOnMount } from "@/components/ui/ConfettiCelebration";
import {
  cn,
  formatBetMethodPick,
  formatOdds,
  formatVCoins,
  timeAgoEs,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/perfil");
  }

  const [config, bets] = await Promise.all([
    getOrCreateEventConfig(),
    prisma.bet.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        pickedFighter: { select: { name: true, nickname: true } },
        fight: {
          select: {
            slug: true,
            title: true,
            status: true,
            redFighter: { select: { name: true } },
            blueFighter: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  const activeBets = bets.filter((b) => b.status === "PENDIENTE");
  const settledBets = bets.filter((b) => b.status !== "PENDIENTE");
  const activeStaked = activeBets.reduce((acc, b) => acc + b.amount, 0);
  const netWorth = user.balance + activeStaked;
  const netDelta = netWorth - config.initialVCoins;
  const wonCount = settledBets.filter((b) => b.status === "GANADA").length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <ConfettiOnMount active={wonCount > 0} />

      {/* Header Perfil */}
      <div className="velada-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-4xl text-white sm:text-5xl">
                {user.displayName.toUpperCase()}
              </h1>
              <RoleBadge role={user.role} isVip={user.isVip} size="sm" />
            </div>
            <p className="text-xs text-zinc-400">
              @{user.username} · Mi Cartera Oficial de V-Coins
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.role === "FIGHTER" && (
              <Link
                href="/panel-peleador"
                className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold uppercase text-rose-200 hover:bg-rose-500/25"
              >
                Ir a Mi Rincón de Peleador →
              </Link>
            )}
            {user.role === "JUDGE" && (
              <Link
                href="/panel-juez"
                className="rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2 text-xs font-bold uppercase text-sky-200 hover:bg-sky-500/25"
              >
                Abrir Cabina de Juez →
              </Link>
            )}
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold uppercase text-amber-200 hover:bg-amber-500/25"
              >
                Abrir Centro Admin →
              </Link>
            )}
          </div>
        </div>

        {/* Wallet Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-emerald-300">
              <Wallet className="h-3.5 w-3.5" />
              Saldo Disponible
            </span>
            <span className="font-display mt-1 block text-3xl text-white">
              {formatVCoins(user.balance)} VC
            </span>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              En Apuestas Activas
            </span>
            <span className="font-display mt-1 block text-3xl text-white">
              {formatVCoins(activeStaked)} VC
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-zinc-400">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              Patrimonio Total
            </span>
            <span className="font-display mt-1 block text-3xl text-white">
              {formatVCoins(netWorth)} VC
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-zinc-400">
              <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
              Balance Neto
            </span>
            <span
              className={cn(
                "font-display mt-1 block text-3xl",
                netDelta >= 0 ? "text-emerald-400" : "text-rose-400"
              )}
            >
              {netDelta >= 0 ? `+${formatVCoins(netDelta)}` : formatVCoins(netDelta)} VC
            </span>
          </div>
        </div>
      </div>

      {/* APUESTAS ACTIVAS */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-3xl text-white">
            BOLETOS EN JUEGO ({activeBets.length})
          </h2>
          <Link
            href="/apuestas"
            className="text-xs font-bold text-amber-400 hover:underline"
          >
            + Hacer nueva apuesta
          </Link>
        </div>

        {activeBets.length === 0 ? (
          <div className="velada-card rounded-2xl p-8 text-center">
            <Swords className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-2 text-sm font-semibold text-zinc-300">
              No tienes apuestas activas ahora mismo.
            </p>
            <Link
              href="/apuestas"
              className="mt-3 inline-block rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold uppercase text-zinc-950"
            >
              Ir a la Casa de Apuestas
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {activeBets.map((bet) => (
              <div
                key={bet.id}
                className="velada-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
              >
                <div>
                  <Link
                    href={`/combates/${bet.fight.slug}`}
                    className="text-xs font-bold text-amber-400 hover:underline"
                  >
                    {bet.fight.redFighter.name} vs {bet.fight.blueFighter.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-white">
                      Gana {bet.pickedFighter.name}
                    </span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                      @ {formatOdds(bet.oddsAtPlacement)}
                    </span>
                    {bet.methodPick && (
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-zinc-300">
                        {formatBetMethodPick(bet.methodPick)}
                      </span>
                    )}
                  </div>
                  {bet.message && (
                    <p className="mt-1 text-xs italic text-zinc-400">
                      &ldquo;{bet.message}&rdquo;
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <span className="block font-mono text-base font-black text-amber-300">
                    {formatVCoins(bet.amount)} VC
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Est. ~{formatVCoins(Math.round(bet.amount * bet.oddsAtPlacement))} VC ·{" "}
                    {timeAgoEs(bet.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* HISTORIAL RESUELTO */}
      <section className="mt-10">
        <h2 className="font-display mb-3 text-3xl text-white">
          HISTORIAL DE APUESTAS RESUELTAS ({settledBets.length})
        </h2>

        {settledBets.length === 0 ? (
          <div className="velada-card rounded-2xl p-6 text-center text-xs text-zinc-400">
            Tus apuestas aparecerán aquí con su ganancia o pérdida exacta en cuanto finalicen los combates.
          </div>
        ) : (
          <div className="space-y-2.5">
            {settledBets.map((bet) => {
              const won = bet.status === "GANADA";
              const refunded = bet.status === "REEMBOLSADA";
              const profit = (bet.payout ?? 0) - bet.amount;

              return (
                <div
                  key={bet.id}
                  className={cn(
                    "velada-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4",
                    won && "border-emerald-500/35"
                  )}
                >
                  <div className="flex items-start gap-3">
                    {won ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400" />
                    ) : refunded ? (
                      <Coins className="mt-0.5 h-5 w-5 text-amber-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 text-rose-400" />
                    )}
                    <div>
                      <Link
                        href={`/combates/${bet.fight.slug}`}
                        className="text-xs font-semibold text-zinc-400 hover:text-white"
                      >
                        {bet.fight.redFighter.name} vs {bet.fight.blueFighter.name}
                      </Link>
                      <div className="font-bold text-white">
                        Apostaste {formatVCoins(bet.amount)} VC por{" "}
                        {bet.pickedFighter.name}
                        {bet.methodHit && (
                          <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                            +BONUS MÉTODO EXACTO
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    {won ? (
                      <>
                        <span className="block text-sm font-black text-emerald-400">
                          COBRADO: +{formatVCoins(bet.payout ?? 0)} VC
                        </span>
                        <span className="text-[11px] text-emerald-300/80">
                          Beneficio neto: +{formatVCoins(profit)} VC
                        </span>
                      </>
                    ) : refunded ? (
                      <span className="text-sm font-bold text-amber-300">
                        REEMBOLSADA ({formatVCoins(bet.amount)} VC)
                      </span>
                    ) : (
                      <span className="text-sm font-bold text-rose-400">
                        -{formatVCoins(bet.amount)} VC
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
