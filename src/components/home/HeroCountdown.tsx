"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Coins,
  Flame,
  MapPin,
  Radio,
  Share2,
  Shield,
  Swords,
  Timer,
} from "lucide-react";

interface HeroCountdownProps {
  eventName: string;
  subtitle: string;
  eventDateIso: string;
  location: string;
  roundsPerFight: number;
  restSeconds: number;
  announcementBanner?: string | null;
  streamUrl?: string | null;
  isLoggedIn: boolean;
}

function getRemainingParts(targetMs: number) {
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { diff, days, hours, minutes, seconds };
}

export function HeroCountdown({
  eventName,
  subtitle,
  eventDateIso,
  location,
  roundsPerFight,
  restSeconds,
  announcementBanner,
  streamUrl,
  isLoggedIn,
}: HeroCountdownProps) {
  const targetMs = new Date(eventDateIso).getTime();
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => getRemainingParts(targetMs));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTimeLeft(getRemainingParts(targetMs));
    const interval = setInterval(() => {
      setTimeLeft(getRemainingParts(targetMs));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetMs]);

  const formattedDate = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(new Date(eventDateIso));

  const handleShareWhatsApp = () => {
    const url = typeof window !== "undefined" ? window.location.origin : "";
    const text = `🥊 ¡Entra a ${eventName.toUpperCase()} (${location})! Crea tu cuenta en 10 seg, recibe 1.000 V-Coins gratis y apuesta por tus favoritos: ${url}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      handleShareWhatsApp();
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-white/[0.08] pb-12 pt-4 sm:pb-16 sm:pt-6">
      {/* Ambient Spotlights */}
      <div className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-amber-500/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-20 -left-24 h-72 w-72 rounded-full bg-rose-600/15 blur-[110px]" />
      <div className="pointer-events-none absolute top-20 -right-24 h-72 w-72 rounded-full bg-blue-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Live Announcement Banner */}
        {announcementBanner && (
          <div className="mx-auto mb-6 flex max-w-3xl items-center justify-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-center text-xs font-semibold text-amber-200 shadow-[0_0_25px_rgba(245,158,11,0.15)]">
            <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="line-clamp-1">{announcementBanner}</span>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400">
            <Swords className="h-3.5 w-3.5 text-rose-500" />
            GALA OFICIAL DE BOXEO ENTRE AMIGOS
          </div>

          <h1 className="font-display mt-4 bg-gradient-to-b from-white via-amber-100 to-amber-500 bg-clip-text text-6xl leading-[0.92] tracking-wider text-transparent drop-shadow-[0_6px_30px_rgba(245,158,11,0.25)] sm:text-8xl lg:text-9xl">
            {eventName.toUpperCase()}
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-zinc-300 sm:text-base">
            {subtitle} · Cinco combates inolvidables, jueces oficiales en vivo y predicciones con V-Coins gratuitas.
          </p>

          {/* Metadata Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-zinc-200 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121217]/90 px-3 py-1.5 capitalize">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              {formattedDate} (CET)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121217]/90 px-3 py-1.5">
              <MapPin className="h-3.5 w-3.5 text-rose-400" />
              {location}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121217]/90 px-3 py-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              {roundsPerFight} Asaltos · {restSeconds}s Descanso
            </span>
          </div>

          {/* Countdown Box */}
          <div className="mx-auto mt-8 max-w-xl">
            {mounted && timeLeft.diff === 0 ? (
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-rose-500/50 bg-rose-600/20 px-6 py-4 text-lg font-extrabold uppercase tracking-wider text-rose-200 shadow-[0_0_35px_rgba(225,29,72,0.35)]">
                <Radio className="h-5 w-5 animate-ping text-rose-400" />
                ¡LA VELADITA ESTÁ EN MARCHA!
              </div>
            ) : (
              <div>
                <div className="mb-2 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                  <Timer className="h-3.5 w-3.5 text-amber-400" />
                  CUENTA ATRÁS PARA EL CAMPANAZO INICIAL
                </div>
                <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                  {[
                    { label: "DÍAS", val: mounted ? timeLeft.days : 11 },
                    { label: "HORAS", val: mounted ? timeLeft.hours : 4 },
                    { label: "MINUTOS", val: mounted ? timeLeft.minutes : 22 },
                    { label: "SEGUNDOS", val: mounted ? timeLeft.seconds : 0 },
                  ].map((box) => (
                    <div
                      key={box.label}
                      className="velada-card relative overflow-hidden rounded-2xl px-2 py-3.5 shadow-lg sm:py-4"
                    >
                      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
                      <div className="font-display text-4xl leading-none text-white tabular-nums sm:text-5xl">
                        {String(box.val).padStart(2, "0")}
                      </div>
                      <div className="mt-1 text-[10px] font-bold tracking-[0.18em] text-amber-400/90">
                        {box.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#cartelera"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider text-zinc-950 shadow-[0_0_30px_rgba(245,158,11,0.35)] transition hover:scale-[1.02] active:scale-[0.99]"
            >
              <Swords className="h-4 w-4" />
              Ver Cartelera y Apostar
            </a>

            {!isLoggedIn && (
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-3.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <Coins className="h-4 w-4 text-amber-400" />
                Reclamar 1.000 V-Coins
              </Link>
            )}

            <button
              type="button"
              onClick={handleShareWhatsApp}
              onContextMenu={(e) => {
                e.preventDefault();
                handleCopyLink();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.1]"
            >
              <Share2 className="h-4 w-4 text-emerald-400" />
              {copied ? "¡Enlace copiado!" : "Pasar por WhatsApp"}
            </button>

            {streamUrl && (
              <a
                href={streamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-600/20 px-4 py-3.5 text-sm font-bold text-rose-200 transition hover:bg-rose-600/30"
              >
                <Radio className="h-4 w-4 animate-pulse text-rose-400" />
                Ver Directo
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
