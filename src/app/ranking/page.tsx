import { Crown } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getLeaderboard, getOrCreateEventConfig } from "@/lib/queries";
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
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
          Saldo disponible + en juego
        </span>
        <h1 className="font-display mt-0.5 text-3xl tracking-wide text-white sm:text-4xl">
          CLASIFICACIÓN GENERAL
        </h1>
      </div>

      {/* Podio Top 3 */}
      {podium.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {podium.map((entry, idx) => (
            <div
              key={entry.userId}
              className={cn(
                "rounded-2xl p-5",
                idx === 0 ? "velada-card-gold" : "velada-card"
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold",
                    idx === 0
                      ? "bg-amber-400 text-zinc-950"
                      : idx === 1
                      ? "bg-zinc-200 text-zinc-950"
                      : "bg-amber-700 text-white"
                  )}
                >
                  {idx === 0 ? <Crown className="h-4 w-4" /> : `#${idx + 1}`}
                </span>
                <span className="font-mono text-lg font-extrabold text-emerald-400">
                  {formatVCoins(entry.netWorth)} PTS
                </span>
              </div>

              <h2 className="font-display mt-3 truncate text-2xl text-white">
                {entry.displayName.toUpperCase()}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Disponible: {formatVCoins(entry.balance)} · En juego:{" "}
                {formatVCoins(entry.activeStaked)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tabla */}
      <div className="velada-card mt-6 overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-black/30 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Participante</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="hidden px-4 py-3 text-right sm:table-cell">
                  En juego
                </th>
                <th className="px-4 py-3 text-right">Aciertos</th>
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
                    <td className="px-4 py-3 font-mono font-bold text-zinc-400">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-white">
                        {row.displayName}
                      </span>
                      {isMe && (
                        <span className="ml-2 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-zinc-950">
                          Tú
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                      {formatVCoins(row.netWorth)} PTS
                    </td>
                    <td className="hidden px-4 py-3 text-right font-mono text-zinc-400 sm:table-cell">
                      {formatVCoins(row.activeStaked)} PTS
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-zinc-300">
                      {row.settledBets > 0
                        ? `${row.wonBets}/${row.settledBets}`
                        : "—"}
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
