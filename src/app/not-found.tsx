import Link from "next/link";
import { Swords } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-amber-500/40 bg-amber-500/15 text-amber-400">
        <Swords className="h-8 w-8" />
      </div>
      <h1 className="font-display mt-4 text-6xl text-white">
        404 · FUERA DEL RING
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        Ese combate o página no existe en la cartelera oficial de La Veladita del Año 1.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-amber-400 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
      >
        Volver a la Cartelera Oficial
      </Link>
    </div>
  );
}
