import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateEventConfig } from "@/lib/queries";
import { ConfettiOnMount } from "@/components/ui/ConfettiCelebration";
import { cn, formatOdds, formatVCoins, timeAgoEs } from "@/lib/utils";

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
        pickedFighter: { select: { name: true } },
        fight: {
          select: {
            slug: true,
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
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <ConfettiOnMount active={wonCount > 0} />

      <div className="velada-card rounded-2xl p-5 sm:rounded-3xl sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl text-white sm:text-4xl">
              {user.displayName.toUpperCase()}
            </h1>
            <p className="text-xs text-zinc-400">@{user.username}</p>
          </div>

          <Link
            href="/apuestas"
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold uppercase text-zinc-950 transition hover:bg-amber-300"
          >
            Nueva apuesta
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Disponible
            </span>
            <span className="font-display mt-1 block text-2xl text-white sm:text-3xl">
              {formatVCoins(user.balance)} PTS
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              En juego
            </span>
            <span className="font-display mt-1 block text-2xl text-amber-300 sm:text-3xl">
              {formatVCoins(activeStaked)} PTS
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Balance
            </span>
            <span
              className={cn(
                "font-display mt-1 block text-2xl sm:text-3xl",
                netDelta >= 0 ? "text-emerald-400" : "text-rose-400"
              )}
            >
              {netDelta >= 0 ? `+${formatVCoins(netDelta)}` : formatVCoins(netDelta)}
            </span>
          </div>
        </div>
      </div>

      {/* Activas */}
      <section className="mt-6">
        <h2 className="font-display mb-3 text-xl text-white sm:text-2xl">
          APUESTAS ACTIVAS ({activeBets.length})
        </h2>

        {activeBets.length === 0 ? (
          <p className="velada-card rounded-2xl p-6 text-center text-xs text-zinc-400">
            No tienes apuestas pendientes.
          </p>
        ) : (
          <div className="space-y-2.5">
            {activeBets.map((bet) => (
              <div
                key={bet.id}
                className="velada-card flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs sm:text-sm"
              >
                <div>
                  <span className="font-semibold text-white">
                    {bet.pickedFighter.name}
                  </span>
                  <span className="ml-2 font-mono text-xs text-emerald-400">
                    @{formatOdds(bet.oddsAtPlacement)}
                  </span>
                  <Link
                    href={`/combates/${bet.fight.slug}`}
                    className="block text-[11px] text-zinc-500 hover:text-zinc-300"
                  >
                    {bet.fight.redFighter.name} vs {bet.fight.blueFighter.name}
                  </Link>
                </div>

                <div className="text-right font-mono">
                  <span className="block font-bold text-amber-300">
                    {formatVCoins(bet.amount)} PTS
                  </span>
                  <span className="font-sans text-[11px] text-zinc-500">
                    {timeAgoEs(bet.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Resueltas */}
      {settledBets.length > 0 && (
        <section className="mt-6">
          <h2 className="font-display mb-3 text-xl text-white sm:text-2xl">
            HISTORIAL ({settledBets.length})
          </h2>
          <div className="space-y-2">
            {settledBets.map((bet) => {
              const won = bet.status === "GANADA";
              return (
                <div
                  key={bet.id}
                  className="velada-card flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-semibold text-white">
                      {bet.pickedFighter.name}
                    </span>
                    <span className="ml-2 text-xs text-zinc-500">
                      ({bet.fight.redFighter.name} vs {bet.fight.blueFighter.name})
                    </span>
                  </div>
                  <span
                    className={cn(
                      "font-mono font-bold",
                      won
                        ? "text-emerald-400"
                        : bet.status === "REEMBOLSADA"
                        ? "text-amber-300"
                        : "text-rose-400"
                    )}
                  >
                    {won
                      ? `+${formatVCoins(bet.payout ?? 0)} PTS`
                      : bet.status === "REEMBOLSADA"
                      ? `${formatVCoins(bet.amount)} PTS`
                      : `-${formatVCoins(bet.amount)} PTS`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
