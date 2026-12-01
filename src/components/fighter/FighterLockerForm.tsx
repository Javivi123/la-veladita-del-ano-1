"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, CheckCircle2, Save } from "lucide-react";
import { updateMyFighterProfileAction } from "@/actions/fighter-actions";
import { compressImageFileToDataUrl } from "@/lib/image-upload";
import { FighterPortrait } from "@/components/ui/FighterPortrait";

interface FighterData {
  id: string;
  name: string;
  nickname: string;
  photoUrl: string;
  weightKg: number;
  heightCm: number;
  reachCm: number;
  age: number;
  stance: string;
  style: string;
  cornerCoach: string;
  quote: string;
}

export function FighterLockerForm({
  fighter,
  corner,
}: {
  fighter: FighterData;
  corner: "RED" | "BLUE";
}) {
  const router = useRouter();
  const [nickname, setNickname] = useState(fighter.nickname);
  const [quote, setQuote] = useState(fighter.quote);
  const [weightKg, setWeightKg] = useState(fighter.weightKg);
  const [heightCm, setHeightCm] = useState(fighter.heightCm);
  const [reachCm, setReachCm] = useState(fighter.reachCm);
  const [age, setAge] = useState(fighter.age);
  const [stance, setStance] = useState(fighter.stance);
  const [style, setStyle] = useState(fighter.style);
  const [cornerCoach, setCornerCoach] = useState(fighter.cornerCoach);
  const [photoUrl, setPhotoUrl] = useState(fighter.photoUrl);

  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setPhotoUrl(compressed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo procesar la foto."
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const res = await updateMyFighterProfileAction({
        nickname,
        quote,
        weightKg: Number(weightKg),
        heightCm: Number(heightCm),
        reachCm: Number(reachCm),
        age: Number(age),
        stance,
        style,
        cornerCoach,
        photoUrl,
      });

      if (!res.ok) {
        setError(res.error || "Error al guardar cambios.");
        return;
      }

      setSaved(true);
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="velada-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="font-display text-3xl text-white">
            EDITAR MI FICHA &ldquo;TALE OF THE TAPE&rdquo;
          </h2>
          <p className="text-xs text-zinc-400">
            Personaliza tu apodo, datos físicos, esquina y frase de presentación para el cartel oficial
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Preview Retrato + Subida */}
        <div className="flex flex-col items-center md:col-span-4">
          <div className="relative h-56 w-48 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0E] p-2">
            <FighterPortrait
              src={photoUrl}
              alt={fighter.name}
              corner={corner}
              className="h-full w-full"
            />
          </div>

          <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25">
            <Camera className="h-3.5 w-3.5" />
            Subir Foto desde Móvil
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <input
            type="text"
            value={photoUrl.startsWith("data:") ? "" : photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="/fighters/tu-foto.png o URL"
            className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-[11px] text-zinc-300 outline-none focus:border-amber-400"
          />
        </div>

        {/* Campos físicos y de presentación */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:col-span-8">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
              Mote / Apodo Oficial
            </label>
            <input
              type="text"
              required
              maxLength={45}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
              Esquina / Entrenador Asignado
            </label>
            <input
              type="text"
              maxLength={60}
              value={cornerCoach}
              onChange={(e) => setCornerCoach(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
                Altura (cm)
              </label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
                Alcance (cm)
              </label>
              <input
                type="number"
                value={reachCm}
                onChange={(e) => setReachCm(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
                Edad
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
                Guardia
              </label>
              <select
                value={stance}
                onChange={(e) => setStance(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              >
                <option value="Diestro">Diestro</option>
                <option value="Zurdo">Zurdo</option>
                <option value="Ambidiestro">Ambidiestro</option>
                <option value="Ambidiestra">Ambidiestra</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
                Estilo
              </label>
              <input
                type="text"
                maxLength={45}
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
              Frase de Presentación / Mensaje para tu Rival
            </label>
            <textarea
              rows={2}
              maxLength={220}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          {error}
        </div>
      )}

      {saved && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ¡Ficha de peleador actualizada! Ya luce en toda la cartelera oficial.
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {isPending ? "Guardando..." : "Guardar Ficha Oficial"}
        </button>
      </div>
    </form>
  );
}
