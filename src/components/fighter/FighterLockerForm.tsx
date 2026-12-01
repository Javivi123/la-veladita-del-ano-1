"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, CheckCircle2 } from "lucide-react";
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
  const [stance, setStance] = useState(fighter.stance);
  const [style, setStyle] = useState(fighter.style);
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
        err instanceof Error ? err.message : "No se pudo procesar la imagen."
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
        age: fighter.age,
        stance,
        style,
        cornerCoach: fighter.cornerCoach,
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
    <form onSubmit={handleSubmit} className="velada-card rounded-2xl p-5 sm:rounded-3xl sm:p-6">
      <h2 className="font-display border-b border-white/[0.07] pb-3 text-xl tracking-wide text-white sm:text-2xl">
        MI FICHA TÉCNICA
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
        <div className="flex flex-col items-center md:col-span-4">
          <div className="h-48 w-40 overflow-hidden rounded-2xl border border-white/10 bg-[#09090D] p-2">
            <FighterPortrait
              src={photoUrl}
              alt={fighter.name}
              corner={corner}
              className="h-full w-full"
            />
          </div>

          <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.08]">
            <Camera className="h-3.5 w-3.5 text-amber-400" />
            Cambiar foto
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="space-y-3 md:col-span-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Apodo
              </label>
              <input
                type="text"
                required
                maxLength={45}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Estilo
              </label>
              <input
                type="text"
                maxLength={45}
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Peso (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Altura (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Alcance (cm)</label>
              <input
                type="number"
                value={reachCm}
                onChange={(e) => setReachCm(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Guardia</label>
              <select
                value={stance}
                onChange={(e) => setStance(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
              >
                <option value="Diestro">Diestro</option>
                <option value="Zurdo">Zurdo</option>
                <option value="Ambidiestro">Ambidiestro</option>
                <option value="Ambidiestra">Ambidiestra</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Frase de presentación
            </label>
            <input
              type="text"
              maxLength={180}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          {error}
        </div>
      )}

      {saved && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          Ficha actualizada correctamente.
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
        >
          {isPending ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
