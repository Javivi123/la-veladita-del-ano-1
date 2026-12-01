import Link from "next/link";
import { ShieldCheck, Swords } from "lucide-react";

export function Footer({
  eventName = "La Veladita del Año 1",
  location = "Casa de Guille",
}: {
  eventName?: string;
  location?: string;
}) {
  return (
    <footer className="mt-16 border-t border-white/[0.07] bg-[#050507] pb-24 pt-10 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Swords className="h-5 w-5 text-amber-400" />
              <span className="font-display text-2xl tracking-wider text-white">
                {eventName.toUpperCase()}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Sábado 12 de diciembre de 2026 · {location} · Evento privado de boxeo amateur entre amigos.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-zinc-400">
            <Link href="/" className="hover:text-amber-400">
              Cartelera
            </Link>
            <Link href="/apuestas" className="hover:text-emerald-400">
              Casa de Apuestas
            </Link>
            <Link href="/ranking" className="hover:text-amber-400">
              Ranking
            </Link>
            <Link href="/perfil" className="hover:text-white">
              Mi Cartera
            </Link>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-950/15 p-3.5 text-xs text-zinc-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <p>
            <strong className="text-zinc-200">Juego Social 100% Gratuito (V-Coins):</strong>{" "}
            Esta plataforma utiliza exclusivamente puntos ficticios gratuitos (<em>V-Coins</em>) sin valor monetario real, sin compras, sin depósitos ni premios económicos. Creada exclusivamente para entretenimiento y porra amistosa entre amigos en {location}.
          </p>
        </div>
      </div>
    </footer>
  );
}
