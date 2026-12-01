import { Flame, Crown, Coins } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getGlobalEventAnalytics,
  getOrCreateEventConfig,
  getPublicBetsFeed,
} from "@/lib/queries";
import { SportsbookBoard } from "@/components/bets/SportsbookBoard";
import { LiveBetsFeed } from "@/components/bets/LiveBetsFeed";
import { EventCharts } from "@/components/stats/EventCharts";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
import { LivePulseRefresher } from "@/components/ui/LivePulseRefresher";
import { formatVCoins } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ApuestasPage() {
  const [config, user, analytics, allBets] = await Promise.all([
    getOrCreateEventConfig(),
    getCurrentUser(),
    getGlobalEventAnalytics(),
    getPublicBetsFeed({ limit: 80 }),
  ]);

  const fightsFilterList = analytics.fights.map((f) => ({
    id: f.id,
    label: `Combate ${f.orderIndex}: ${f.redFighter.name} vs ${f.blueFighter.name}`,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <LivePulseRefresher intervalMs={10000} />

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-emerald-400">
            <Flame className="h-3.5 w-3.5" />
            SPORTSBOOK OFICIAL · SISTEMA PARIMUTUEL EN VIVO
          </span>
          <h1 className="font-display mt-1 text-5xl tracking-wide text-white sm:text-6xl">
            CASA DE APUESTAS (V-COINS)
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Las cuotas suben y bajan en tiempo real según dónde meten sus V-Coins tus amigos.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5">
          <Coins className="h-5 w-5 text-amber-400" />
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Bote Global en Juego
            </span>
            <span className="font-mono text-lg font-black text-white">
              {formatVCoins(analytics.totalVCoinsInPlay)} V-Coins
            </span>
          </div>
        </div>
      </div>

      {/* Main Sportsbook Board + Sticky Slip */}
      <SportsbookBoard
        fights={analytics.fights}
        userBalance={user?.balance ?? null}
        userFighterId={user?.fighterId ?? null}
        allowFighterSelfBet={config.allowFighterSelfBet}
      />

      {/* Analytics + Favoritos del Pueblo */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <EventCharts data={analytics.chartByFight} />
        </div>

        <div className="velada-card rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-4">
            <Crown className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-2xl tracking-wide text-white">
                LOS FAVORITOS DEL PUEBLO
              </h2>
              <p className="text-xs text-zinc-400">
                Peleadores con más V-Coins respaldando su victoria
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {analytics.fightersRanked.slice(0, 6).map((f, idx) => (
              <div
                key={f.id}
                className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-[#0B0B10] px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-extrabold text-amber-400">
                    #{idx + 1}
                  </span>
                  <div className="h-9 w-9 overflow-hidden rounded-lg bg-white/[0.04]">
                    <FighterPortrait
                      src={f.photoUrl}
                      alt={f.name}
                      className="h-full w-full"
                    />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-white">
                      {f.name}
                    </span>
                    <span className="block text-[11px] text-zinc-400">
                      &ldquo;{f.nickname}&rdquo; · {f.bettors} apostador(es)
                    </span>
                  </div>
                </div>
                <span className="font-mono text-sm font-black text-emerald-400">
                  {formatVCoins(f.vcoins)} VC
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Filterable Live Feed */}
      <div className="mt-10">
        <LiveBetsFeed
          bets={allBets}
          fightsFilterList={fightsFilterList}
          showFilters
          title="HISTORIAL PÚBLICO COMPLETO DE APUESTAS"
        />
      </div>
    </div>
  );
}
