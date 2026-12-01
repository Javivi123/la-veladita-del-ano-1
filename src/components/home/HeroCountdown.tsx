"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronDown, MapPin, Radio } from "lucide-react";

interface HeroCountdownProps {
  eventName: string;
  subtitle: string;
  eventDateIso: string;
  location: string;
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
  streamUrl,
  isLoggedIn,
}: HeroCountdownProps) {
  const targetMs = new Date(eventDateIso).getTime();
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => getRemainingParts(targetMs));

  useEffect(() => {
    setMounted(true);
    setTimeLeft(getRemainingParts(targetMs));
    const interval = setInterval(() => {
      setTimeLeft(getRemainingParts(targetMs));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetMs]);

  const formattedDate = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(new Date(eventDateIso));

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] py-10 sm:py-16">
      {/* Animated Ambient Lighting */}
      <motion.div
        animate={{ opacity: [0.45, 0.75, 0.45], scale: [1, 1.06, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-amber-500/15 blur-[120px]"
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {/* Metadata Pill */}
          <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              {formattedDate} CET
            </span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-rose-400" />
              {location}
            </span>
          </div>

          {/* Balanced Responsive Title */}
          <h1 className="font-display mt-5 bg-gradient-to-b from-white via-zinc-100 to-amber-300 bg-clip-text text-[2.75rem] leading-[0.96] tracking-wider text-transparent sm:text-6xl lg:text-7xl">
            {eventName.toUpperCase()}
          </h1>

          <p className="mx-auto mt-2.5 max-w-lg text-xs font-medium tracking-wide text-zinc-400 sm:text-sm">
            {subtitle}
          </p>

          {/* Dynamic Countdown */}
          <div className="mx-auto mt-7 max-w-md sm:mt-9">
            {mounted && timeLeft.diff === 0 ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-rose-200">
                <Radio className="h-4 w-4 animate-ping text-rose-400" />
                Evento en directo
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  { label: "Días", val: mounted ? timeLeft.days : 11 },
                  { label: "Horas", val: mounted ? timeLeft.hours : 4 },
                  { label: "Min", val: mounted ? timeLeft.minutes : 0 },
                  { label: "Seg", val: mounted ? timeLeft.seconds : 0 },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="velada-card relative overflow-hidden rounded-2xl py-3 sm:py-4"
                  >
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={unit.val}
                        initial={{ y: -8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 8, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="font-display text-3xl leading-none text-white tabular-nums sm:text-4xl"
                      >
                        {String(unit.val).padStart(2, "0")}
                      </motion.div>
                    </AnimatePresence>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Clean Action Row */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#cartelera"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 shadow-[0_8px_28px_rgba(245,158,11,0.28)] transition hover:bg-amber-300 sm:px-6 sm:py-3 sm:text-sm"
            >
              Ver Cartelera
              <ChevronDown className="h-4 w-4" />
            </a>

            {!isLoggedIn && (
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.09] sm:px-6 sm:py-3 sm:text-sm"
              >
                Crear Cuenta · 100 PTS
              </Link>
            )}

            {streamUrl && (
              <a
                href={streamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-600/15 px-5 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-600/25 sm:py-3 sm:text-sm"
              >
                <Radio className="h-3.5 w-3.5 animate-pulse text-rose-400" />
                Directo
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
