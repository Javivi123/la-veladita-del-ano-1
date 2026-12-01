export function Footer({
  eventName = "La Veladita del Año I",
  location = "Casa de Guille",
}: {
  eventName?: string;
  location?: string;
}) {
  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-[#050507] pb-24 pt-8 md:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-zinc-500 sm:flex-row sm:px-6 sm:text-left">
        <span className="font-medium text-zinc-400">
          {eventName} · 12 Dic 2026 · {location}
        </span>
        <span>Plataforma privada con puntos virtuales sin valor monetario</span>
      </div>
    </footer>
  );
}
