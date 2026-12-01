import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getGlobalEventAnalytics,
  getLeaderboard,
  getOrCreateEventConfig,
  getPublicBetsFeed,
} from "@/lib/queries";
import { HeroCountdown } from "@/components/home/HeroCountdown";
import { FightVsCard } from "@/components/fights/FightVsCard";
import { LiveBetsFeed } from "@/components/bets/LiveBetsFeed";
import { LivePulseRefresher } from "@/components/ui/LivePulseRefresher";
import { formatVCoins } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let dbData: {
    config: Awaited<ReturnType<typeof getOrCreateEventConfig>>;
    user: Awaited<ReturnType<typeof getCurrentUser>>;
    analytics: Awaited<ReturnType<typeof getGlobalEventAnalytics>>;
    recentBets: Awaited<ReturnType<typeof getPublicBetsFeed>>;
    top5: Awaited<ReturnType<typeof getLeaderboard>>;
  } | null = null;

  try {
    const [config, user, analytics, recentBets] = await Promise.all([
      getOrCreateEventConfig(),
      getCurrentUser(),
      getGlobalEventAnalytics(),
      getPublicBetsFeed({ limit: 10 }),
    ]);
    const leaderboard = await getLeaderboard(config.initialVCoins);
    dbData = {
      config,
      user,
      analytics,
      recentBets,
      top5: leaderboard.slice(0, 5),
    };
  } catch {
    dbData = null;
  }

  if (!dbData) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="velada-card-gold rounded-3xl p-6 sm:p-8">
          <h1 className="font-display text-3xl text-white sm:text-4xl">
            CONECTA LA BASE DE DATOS EN VERCEL
          </h1>
          <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
            <li>1. Abre la pestaña <strong>Storage</strong> en tu proyecto de Vercel.</li>
            <li>2. Crea una base de datos gratuita <strong>Neon Postgres</strong> y pulsa <strong>Connect</strong>.</li>
            <li>3. En <strong>Deployments</strong>, pulsa <strong>Redeploy</strong>.</li>
          </ol>
        </div>
      </div>
    );
  }

  const { config, user, analytics, recentBets, top5 } = dbData;

  return (
    <div className="pb-8">
      <LivePulseRefresher intervalMs={12000} />

      {/* 1. HERO OFICIAL */}
      <HeroCountdown
        eventName={config.eventName}
        subtitle={config.subtitle}
        eventDateIso={config.eventDate.toISOString()}
        location={config.location}
        streamUrl={config.streamUrl}
        isLoggedIn={Boolean(user)}
      />

      {/* 2. CARTELERA OFICIAL */}
      <section id="cartelera" className="mx-auto mt-10 max-w-6xl px-4 sm:mt-14 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
              Orden Oficial · {config.roundsPerFight} Asaltos
            </span>
            <h2 className="font-display mt-0.5 text-3xl tracking-wide text-white sm:text-4xl">
              CARTELERA OFICIAL
            </h2>
          </div>

          <Link
            href="/apuestas"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.08]"
          >
            Modo Apuestas
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-4 sm:space-y-5">
          {analytics.fights.map((fight, idx) => (
            <FightVsCard
              key={fight.id}
              fight={fight}
              index={idx}
              userBalance={user?.balance ?? null}
              userFighterId={user?.fighterId ?? null}
              allowFighterSelfBet={config.allowFighterSelfBet}
            />
          ))}
        </div>
      </section>

      {/* 3. ACTIVIDAD EN VIVO + TOP CLASIFICACIÓN */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:mt-14 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LiveBetsFeed bets={recentBets} title="ÚLTIMOS MOVIMIENTOS" />
          </div>

          <div className="lg:col-span-5">
            <div className="velada-card rounded-2xl p-5 sm:rounded-3xl sm:p-6">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
                <h3 className="font-display text-xl tracking-wide text-white sm:text-2xl">
                  CLASIFICACIÓN
                </h3>
                <Link
                  href="/ranking"
                  className="text-xs font-semibold text-amber-400 hover:underline"
                >
                  Ver todo →
                </Link>
              </div>

              <div className="mt-3.5 divide-y divide-white/[0.05]">
                {top5.map((entry, idx) => (
                  <div
                    key={entry.userId}
                    className="flex items-center justify-between py-2.5 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                          idx === 0
                            ? "bg-amber-400 text-zinc-950"
                            : idx === 1
                            ? "bg-zinc-200 text-zinc-950"
                            : idx === 2
                            ? "bg-amber-700 text-white"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-white">
                        {entry.displayName}
                      </span>
                    </div>

                    <span className="font-mono text-xs font-bold text-emerald-400 sm:text-sm">
                      {formatVCoins(entry.netWorth)} PTS
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
