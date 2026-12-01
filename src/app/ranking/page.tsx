import { Crown, Flame, Medal, TrendingUp, Trophy } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getLeaderboard, getOrCreateEventConfig } from "@/lib/queries";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { cn, formatVCoins } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RankingPage() {
  const [config, currentUser] = await Promise.all([
    getOrCreateEventConfig(),
    getCurrentUser(),
  ]);
  const leaderboard = await getLeaderboard(config.initialVCoins);
  const podium = leaderboard.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-300">
          <Trophy className="h-3.5 w-3.5" />
          CLASIFICACIÓN GENERAL DE LA NOCHE
        </span>
        <h1 className="font-display mt-3 text-5xl tracking-wide text-white sm:text-7xl">
          RANKING DE APOSTADORES
        </h1>
        <p className="mx-auto mt-1 max-w-xl text-sm text-zinc-400">
          Ordenado por patrimonio total (Saldo disponible + V-Coins en apuestas activas). ¿Quién saldrá coronado Rey de las Predicciones en {config.location}?
        </p>
      </div>

      {/* PODIO TOP 3 */}
      {podium.length > 0 && (
        <div className="mt-8 grid grid-cols-1 items-end gap-4 md:grid-cols-3">
          {[podium[1], podium[0], podium[2]].map((entry, visualIdx) => {
            if (!entry) return <div key={visualIdx} className="hidden md:block" />;
            const realRank =
              entry.userId === podium[0]?.userId
                ? 1
                : entry.userId === podium[1]?.userId
                ? 2
                : 3;

            return (
              <div
                key={entry.userId}
                className={cn(
                  "relative rounded-3xl p-6 text-center transition",
                  realRank === 1
                    ? "velada-card-gold order-first md:order-none md:pb-9"
                    : "velada-card"
                )}
              >
                <div
                  className={cn(
                    "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl font-display text-2xl shadow-lg",
                    realRank === 1
                      ? "bg-amber-400 text-zinc-950"
                      : realRank === 2
                      ? "bg-zinc-200 text-zinc-950"
                      : "bg-amber-700 text-white"
                  )}
                >
                  {realRank === 1 ? <Crown className="h-6 w-6" /> : `#${realRank}`}
                </div>

                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <h2 className="font-display text-3xl text-white">
                    {entry.displayName.toUpperCase()}
                  </h2>
                </div>
                <div className="mt-1 flex justify-center">
                  <RoleBadge role={entry.role} isVip={entry.isVip} size="sm" />
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-3">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Patrimonio Total
                  </span>
                  <span className="font-mono text-2xl font-black text-emerald-400">
                    {formatVCoins(entry.netWorth)} VC
                  </span>
                  <span className="mt-0.5 block text-[11px] text-zinc-400">
                    Libre: {formatVCoins(entry.balance)} · En juego:{" "}
                    {formatVCoins(entry.activeStaked)}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-xl bg-white/[0.03] p-2">
                    <span className="block text-[10px] text-zinc-500">Acierto</span>
                    <span className="font-mono font-bold text-white">
                      {entry.settledBets > 0 ? `${entry.winRate}%` : "—"}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] p-2">
                    <span className="block text-[10px] text-zinc-500">Boletos</span>
                    <span className="font-mono font-bold text-white">
                      {entry.totalBets}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] p-2">
                    <span className="block text-[10px] text-zinc-500">Racha</span>
                    <span className="font-mono font-bold text-amber-300">
                      {entry.currentStreak > 0
                        ? `🔥 +${entry.currentStreak}`
                        : entry.currentStreak < 0
                        ? `${entry.currentStreak}`
                        : "0"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLA COMPLETA */}
      <div className="velada-card mt-8 overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2">
            <Medal className="h-5 w-5 text-amber-400" />
            <h3 className="font-display text-2xl text-white">
              TABLA GENERAL ({leaderboard.length} PARTICIPANTES)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            Banca inicial: {formatVCoins(config.initialVCoins)} VC
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-black/30 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Apostador</th>
                <th className="px-4 py-3 text-right">Patrimonio</th>
                <th className="hidden px-4 py-3 text-right sm:table-cell">
                  Saldo Libre
                </th>
                <th className="hidden px-4 py-3 text-right md:table-cell">
                  En Juego
                </th>
                <th className="px-4 py-3 text-center">% Aciertos</th>
                <th className="hidden px-4 py-3 text-right lg:table-cell">
                  Mayor Ganancia
                </th>
                <th className="px-4 py-3 text-center">Racha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {leaderboard.map((row, idx) => {
                const isMe = currentUser?.id === row.userId;
                return (
                  <tr
                    key={row.userId}
                    className={cn(
                      "transition hover:bg-white/[0.03]",
                      isMe && "bg-amber-500/10"
                    )}
                  >
                    <td className="px-4 py-3.5 font-mono font-extrabold text-zinc-300">
                      #{idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-white">
                          {row.displayName}
                        </span>
                        {isMe && (
                          <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black uppercase text-zinc-950">
                            TÚ
                          </span>
                        )}
                        <RoleBadge role={row.role} isVip={row.isVip} />
                      </div>
                      <span className="text-[11px] text-zinc-500">
                        @{row.username} · {row.totalBets} apuestas
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-black text-emerald-400">
                      {formatVCoins(row.netWorth)} VC
                    </td>
                    <td className="hidden px-4 py-3.5 text-right font-mono text-zinc-300 sm:table-cell">
                      {formatVCoins(row.balance)} VC
                    </td>
                    <td className="hidden px-4 py-3.5 text-right font-mono text-amber-300 md:table-cell">
                      {formatVCoins(row.activeStaked)} VC
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono">
                      {row.settledBets > 0 ? (
                        <span className="font-bold text-white">
                          {row.winRate}% ({row.wonBets}/{row.settledBets})
                        </span>
                      ) : (
                        <span className="text-zinc-500">Pendiente</span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3.5 text-right font-mono text-emerald-300 lg:table-cell">
                      {row.biggestWin > 0
                        ? `+${formatVCoins(row.biggestWin)} VC`
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono">
                      {row.currentStreak > 0 ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300">
                          <Flame className="h-3 w-3 text-rose-400" />+
                          {row.currentStreak}
                        </span>
                      ) : row.currentStreak < 0 ? (
                        <span className="text-xs text-rose-400">
                          {row.currentStreak}
                        </span>
                      ) : (
                        <span className="text-zinc-500">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
