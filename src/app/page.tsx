import Link from "next/link";
import {
  Award,
  ChevronRight,
  Coins,
  Crown,
  Flame,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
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
import { EventCharts } from "@/components/stats/EventCharts";
import { RoleBadge } from "@/components/ui/RoleBadge";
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
      getPublicBetsFeed({ limit: 12 }),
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
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="velada-card-gold rounded-3xl p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            ⚡ Casi listo · Falta conectar la Base de Datos en Vercel
          </span>
          <h1 className="font-display mt-4 text-4xl text-white sm:text-5xl">
            CONECTA POSTGRESQL EN 3 CLICS
          </h1>
          <p className="mt-2 text-sm text-zinc-300">
            La aplicación ya está desplegada en Vercel, pero aún no tiene una base de datos PostgreSQL vinculada. Haz esto sin tocar código:
          </p>
          <ol className="mt-5 space-y-3 text-sm text-zinc-200">
            <li className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
              <strong className="text-amber-300">1.</strong> En el panel de tu proyecto en{" "}
              <strong>Vercel</strong>, entra arriba en la pestaña{" "}
              <strong>Storage</strong>.
            </li>
            <li className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
              <strong className="text-amber-300">2.</strong> Pulsa{" "}
              <strong>Create Database → Neon (Serverless Postgres)</strong>, elige el plan gratuito (Free) y dale a <strong>Connect</strong> a este proyecto.
            </li>
            <li className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
              <strong className="text-amber-300">3.</strong> Ve a la pestaña{" "}
              <strong>Deployments</strong>, pulsa los 3 puntitos del último despliegue y haz clic en{" "}
              <strong>Redeploy</strong>. ¡Las tablas, los 5 combates y los usuarios se crearán solos automáticamente!
            </li>
          </ol>
        </div>
      </div>
    );
  }

  const { config, user, analytics, recentBets, top5 } = dbData;

  return (
    <div className="pb-10">
      <LivePulseRefresher intervalMs={12000} />

      {/* 1. HERO CINEMATOGRÁFICO */}
      <HeroCountdown
        eventName={config.eventName}
        subtitle={config.subtitle}
        eventDateIso={config.eventDate.toISOString()}
        location={config.location}
        roundsPerFight={config.roundsPerFight}
        restSeconds={config.restSeconds}
        announcementBanner={config.announcementBanner}
        streamUrl={config.streamUrl}
        isLoggedIn={Boolean(user)}
      />

      {/* 2. BARRA DE ESTADÍSTICAS RÁPIDAS EN VIVO */}
      <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="velada-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <Coins className="h-4 w-4 text-amber-400" />
              V-Coins en Juego
            </div>
            <div className="font-display mt-1 text-3xl text-white sm:text-4xl">
              {formatVCoins(analytics.totalVCoinsInPlay)} VC
            </div>
            <p className="text-[11px] text-emerald-400">
              {analytics.totalBetsCount} boletos sellados en vivo
            </p>
          </div>

          <div className="velada-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <Flame className="h-4 w-4 text-rose-400" />
              Combate Más Caliente
            </div>
            <div className="font-display mt-1 truncate text-2xl text-white sm:text-3xl">
              {analytics.hottestFight
                ? `${analytics.hottestFight.redFighter.name} vs ${analytics.hottestFight.blueFighter.name}`
                : "Por abrir"}
            </div>
            <p className="text-[11px] text-zinc-400">
              {analytics.hottestFight
                ? `${formatVCoins(analytics.hottestFight.stats.totalPool)} V-Coins apostadas`
                : "Esperando apuestas"}
            </p>
          </div>

          <div className="velada-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <Crown className="h-4 w-4 text-amber-400" />
              Favorito del Pueblo
            </div>
            <div className="font-display mt-1 truncate text-2xl text-amber-300 sm:text-3xl">
              {analytics.peoplesFavorite
                ? analytics.peoplesFavorite.name.toUpperCase()
                : "—"}
            </div>
            <p className="text-[11px] text-zinc-400">
              {analytics.peoplesFavorite
                ? `${formatVCoins(analytics.peoplesFavorite.vcoins)} VC de respaldo`
                : "Sin votos aún"}
            </p>
          </div>

          <div className="velada-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <Users className="h-4 w-4 text-sky-400" />
              Comunidad Oficial
            </div>
            <div className="font-display mt-1 text-3xl text-white sm:text-4xl">
              {analytics.totalUsersCount} CUENTAS
            </div>
            <p className="text-[11px] text-zinc-400">
              10 peleadores · 2 jueces · amigos VIP
            </p>
          </div>
        </div>
      </section>

      {/* 3. CARTELERA OFICIAL (ORDEN EXACTO COMBATE 1 -> COMBATE 5 MAIN EVENT) */}
      <section id="cartelera" className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-400">
              <Swords className="h-3.5 w-3.5" />
              PROGRAMA OFICIAL · 5 ENFRENTAMIENTOS
            </span>
            <h2 className="font-display mt-1 text-4xl tracking-wide text-white sm:text-6xl">
              CARTELERA OFICIAL
            </h2>
          </div>

          <Link
            href="/apuestas"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-500/20"
          >
            Vista Casa de Apuestas
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="space-y-6">
          {analytics.fights.map((fight) => (
            <FightVsCard
              key={fight.id}
              fight={fight}
              userBalance={user?.balance ?? null}
              userFighterId={user?.fighterId ?? null}
              allowFighterSelfBet={config.allowFighterSelfBet}
            />
          ))}
        </div>
      </section>

      {/* 4. REGLAS DEL EVENTO + GRÁFICAS DE VOLUMEN */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <EventCharts data={analytics.chartByFight} />
          </div>

          <div className="velada-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Reglamento Oficial
              </div>
              <h3 className="font-display mt-3 text-3xl text-white">
                REGLAS DEL RING EN {config.location.toUpperCase()}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {config.rulesText}
              </p>

              <ul className="mt-4 space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                  <span className="text-zinc-400">Duración pactada</span>
                  <span className="font-bold text-white">
                    {config.roundsPerFight} Asaltos ({Math.round(config.roundDurationSeconds / 60)} min)
                  </span>
                </li>
                <li className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                  <span className="text-zinc-400">Descanso en esquina</span>
                  <span className="font-bold text-amber-300">
                    {config.restSeconds} segundos
                  </span>
                </li>
                <li className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                  <span className="text-zinc-400">Puntuación Jueces</span>
                  <span className="font-bold text-sky-300">
                    Sistema 10-Point Must (10-9 / 10-8)
                  </span>
                </li>
                <li className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                  <span className="text-zinc-400">Cuotas de V-Coins</span>
                  <span className="font-bold text-emerald-400">
                    Parimutuel Dinámico (1.10x – 10.00x)
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-[#0A0A0E] p-3.5 text-xs text-zinc-400">
              <Award className="mb-1 h-4 w-4 text-amber-400" />
              Al finalizar cada pelea, las tarjetas firmadas round por round de los jueces se desbloquean públicamente.
            </div>
          </div>
        </div>
      </section>

      {/* 5. MURO EN VIVO + TOP 5 RANKING */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LiveBetsFeed bets={recentBets} title="ÚLTIMAS APUESTAS EN VIVO" />
          </div>

          <div className="lg:col-span-5">
            <div className="velada-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                    <Trophy className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl tracking-wide text-white">
                      TOP 5 APOSTADORES
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Saldo actual + V-Coins en juego
                    </p>
                  </div>
                </div>

                <Link
                  href="/ranking"
                  className="text-xs font-bold text-amber-400 hover:underline"
                >
                  Ver Ranking →
                </Link>
              </div>

              <div className="mt-4 space-y-2.5">
                {top5.map((entry, idx) => (
                  <div
                    key={entry.userId}
                    className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-[#0C0C12]/90 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-black ${
                          idx === 0
                            ? "bg-amber-400 text-zinc-950"
                            : idx === 1
                            ? "bg-zinc-300 text-zinc-950"
                            : idx === 2
                            ? "bg-amber-700 text-white"
                            : "bg-zinc-800 text-zinc-300"
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-white">
                            {entry.displayName}
                          </span>
                          <RoleBadge role={entry.role} isVip={entry.isVip} />
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          Disp: {formatVCoins(entry.balance)} VC · En juego:{" "}
                          {formatVCoins(entry.activeStaked)} VC
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-sm font-extrabold text-emerald-400">
                        {formatVCoins(entry.netWorth)} VC
                      </span>
                      <span className="block text-[10px] text-zinc-500">
                        {entry.totalBets} boletos
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/ranking"
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-200 transition hover:bg-white/[0.08]"
              >
                Clasificación Completa y Estadísticas
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
