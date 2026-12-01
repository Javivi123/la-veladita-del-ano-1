import { getCurrentUser } from "@/lib/auth";
import {
  getGlobalEventAnalytics,
  getOrCreateEventConfig,
  getPublicBetsFeed,
} from "@/lib/queries";
import { SportsbookBoard } from "@/components/bets/SportsbookBoard";
import { LiveBetsFeed } from "@/components/bets/LiveBetsFeed";
import { LivePulseRefresher } from "@/components/ui/LivePulseRefresher";
import { formatVCoins } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ApuestasPage() {
  const [config, user, analytics, allBets] = await Promise.all([
    getOrCreateEventConfig(),
    getCurrentUser(),
    getGlobalEventAnalytics(),
    getPublicBetsFeed({ limit: 50 }),
  ]);

  const fightsFilterList = analytics.fights.map((f) => ({
    id: f.id,
    label: `${f.redFighter.name} vs ${f.blueFighter.name}`,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <LivePulseRefresher intervalMs={10000} />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Cuotas en tiempo real
          </span>
          <h1 className="font-display mt-0.5 text-3xl tracking-wide text-white sm:text-4xl">
            APUESTAS
          </h1>
        </div>

        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-300">
          Volumen total: {formatVCoins(analytics.totalVCoinsInPlay)} PTS
        </span>
      </div>

      <SportsbookBoard
        fights={analytics.fights}
        userBalance={user?.balance ?? null}
        userFighterId={user?.fighterId ?? null}
        allowFighterSelfBet={config.allowFighterSelfBet}
      />

      <div className="mt-8">
        <LiveBetsFeed
          bets={allBets}
          fightsFilterList={fightsFilterList}
          showFilters
          title="HISTORIAL DE APUESTAS"
        />
      </div>
    </div>
  );
}
