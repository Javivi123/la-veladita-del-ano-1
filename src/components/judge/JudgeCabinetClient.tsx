"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { saveJudgeScorecardAction } from "@/actions/judge-actions";
import { cn, formatFightStatus } from "@/lib/utils";
import type { FightOutcome, FinishMethod } from "@prisma/client";

interface JudgeFightItem {
  id: string;
  slug: string;
  orderIndex: number;
  title: string;
  status: string;
  redFighter: { id: string; name: string; nickname: string };
  blueFighter: { id: string; name: string; nickname: string };
  existingCard: {
    r1Red: number;
    r1Blue: number;
    r2Red: number;
    r2Blue: number;
    r3Red: number;
    r3Blue: number;
    r4Red: number;
    r4Blue: number;
    winnerPick: FightOutcome;
    methodPick: FinishMethod;
    verdictText: string;
    bestMoment: string | null;
    isPublished: boolean;
  } | null;
}

const ROUND_PRESETS: Array<{ label: string; r: number; b: number }> = [
  { label: "10 - 8", r: 10, b: 8 },
  { label: "10 - 9", r: 10, b: 9 },
  { label: "10 - 10", r: 10, b: 10 },
  { label: "9 - 10", r: 9, b: 10 },
  { label: "8 - 10", r: 8, b: 10 },
];

export function JudgeCabinetClient({ fights }: { fights: JudgeFightItem[] }) {
  const router = useRouter();
  const initialFight =
    fights.find((f) => f.status === "EN_DIRECTO") ?? fights[0];
  const [selectedFightId, setSelectedFightId] = useState<string>(
    initialFight?.id ?? ""
  );

  const fight =
    fights.find((f) => f.id === selectedFightId) ?? fights[0] ?? null;

  const [rounds, setRounds] = useState([
    { red: 10, blue: 9 },
    { red: 10, blue: 9 },
    { red: 10, blue: 9 },
    { red: 10, blue: 9 },
  ]);
  const [winnerPick, setWinnerPick] = useState<FightOutcome>("RED");
  const [methodPick, setMethodPick] =
    useState<FinishMethod>("DECISION_UNANIME");
  const [verdictText, setVerdictText] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!fight) return;
    setFeedback(null);
    const card = fight.existingCard;
    if (card) {
      setRounds([
        { red: card.r1Red, blue: card.r1Blue },
        { red: card.r2Red, blue: card.r2Blue },
        { red: card.r3Red, blue: card.r3Blue },
        { red: card.r4Red, blue: card.r4Blue },
      ]);
      setWinnerPick(card.winnerPick);
      setMethodPick(card.methodPick);
      setVerdictText(card.verdictText || "");
    } else {
      setRounds([
        { red: 10, blue: 9 },
        { red: 10, blue: 9 },
        { red: 10, blue: 9 },
        { red: 10, blue: 9 },
      ]);
      setWinnerPick("RED");
      setMethodPick("DECISION_UNANIME");
      setVerdictText("");
    }
  }, [fight]);

  if (!fight) return null;

  const totalRed = rounds.reduce((acc, r) => acc + r.red, 0);
  const totalBlue = rounds.reduce((acc, r) => acc + r.blue, 0);

  const setRoundPair = (idx: number, red: number, blue: number) => {
    const next = rounds.map((item, i) =>
      i === idx
        ? {
            red: Math.min(10, Math.max(6, red)),
            blue: Math.min(10, Math.max(6, blue)),
          }
        : item
    );
    setRounds(next);

    const sumR = next.reduce((acc, r) => acc + r.red, 0);
    const sumB = next.reduce((acc, r) => acc + r.blue, 0);
    if (sumR > sumB) setWinnerPick("RED");
    else if (sumB > sumR) setWinnerPick("BLUE");
    else setWinnerPick("DRAW");
  };

  const handleSave = (publish: boolean) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await saveJudgeScorecardAction({
        fightId: fight.id,
        r1Red: rounds[0].red,
        r1Blue: rounds[0].blue,
        r2Red: rounds[1].red,
        r2Blue: rounds[1].blue,
        r3Red: rounds[2].red,
        r3Blue: rounds[2].blue,
        r4Red: rounds[3].red,
        r4Blue: rounds[3].blue,
        winnerPick,
        methodPick,
        verdictText: verdictText.trim() || "Tarjeta oficial registrada.",
        isPublished: publish,
      });

      if (!res.ok) {
        setFeedback({
          type: "err",
          text: res.error || "No se pudo guardar la tarjeta.",
        });
        return;
      }

      setFeedback({
        type: "ok",
        text: publish ? "Tarjeta oficial publicada." : "Borrador guardado.",
      });
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      {/* Selector de combate */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {fights.map((f) => {
          const active = f.id === fight.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFightId(f.id)}
              className={cn(
                "shrink-0 rounded-xl border px-3.5 py-2 text-left transition",
                active
                  ? "border-amber-400 bg-amber-500/15 text-white"
                  : "border-white/10 bg-[#111116] text-zinc-400 hover:text-white"
              )}
            >
              <span className="block text-[10px] uppercase text-zinc-400">
                Combate {f.orderIndex}{" "}
                {f.existingCard?.isPublished ? "· Publicada" : ""}
              </span>
              <span className="font-display text-lg">
                {f.redFighter.name.toUpperCase()} vs{" "}
                {f.blueFighter.name.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tarjeta */}
      <div className="velada-card rounded-2xl p-5 sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div>
            <span className="text-xs text-zinc-400">
              {fight.title} · {formatFightStatus(fight.status).label}
            </span>
            <h2 className="font-display text-2xl text-white sm:text-3xl">
              {fight.redFighter.name.toUpperCase()} vs{" "}
              {fight.blueFighter.name.toUpperCase()}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 font-display text-2xl text-white sm:text-3xl">
            <span className="text-rose-400">{totalRed}</span>
            <span className="mx-1.5 text-zinc-600">-</span>
            <span className="text-blue-400">{totalBlue}</span>
          </div>
        </div>

        {/* 4 Rounds */}
        <div className="mt-4 space-y-2.5">
          {rounds.map((round, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-black/30 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center justify-between sm:w-36">
                <span className="font-display text-lg text-white">
                  ASALTO {idx + 1}
                </span>
                <span className="font-mono text-xs font-bold text-amber-300 sm:hidden">
                  {round.red} - {round.blue}
                </span>
              </div>

              <div className="grid flex-1 grid-cols-5 gap-1.5">
                {ROUND_PRESETS.map((preset) => {
                  const selected =
                    round.red === preset.r && round.blue === preset.b;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setRoundPair(idx, preset.r, preset.b)}
                      className={cn(
                        "rounded-lg border py-2 font-mono text-xs font-bold transition",
                        selected
                          ? "border-amber-400 bg-amber-500/20 text-amber-200"
                          : "border-white/10 bg-zinc-900/80 text-zinc-300 hover:bg-white/[0.07]"
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Ganador y Método */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Ganador
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setWinnerPick("RED")}
                className={cn(
                  "rounded-xl border py-2 text-xs font-bold transition",
                  winnerPick === "RED"
                    ? "border-rose-500 bg-rose-500/20 text-rose-200"
                    : "border-white/10 bg-black/30 text-zinc-400"
                )}
              >
                {fight.redFighter.name}
              </button>
              <button
                type="button"
                onClick={() => setWinnerPick("DRAW")}
                className={cn(
                  "rounded-xl border py-2 text-xs font-bold transition",
                  winnerPick === "DRAW"
                    ? "border-amber-400 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-black/30 text-zinc-400"
                )}
              >
                Empate
              </button>
              <button
                type="button"
                onClick={() => setWinnerPick("BLUE")}
                className={cn(
                  "rounded-xl border py-2 text-xs font-bold transition",
                  winnerPick === "BLUE"
                    ? "border-blue-500 bg-blue-500/20 text-blue-200"
                    : "border-white/10 bg-black/30 text-zinc-400"
                )}
              >
                {fight.blueFighter.name}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">
              Método
            </label>
            <select
              value={methodPick}
              onChange={(e) => setMethodPick(e.target.value as FinishMethod)}
              className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-amber-400 sm:text-sm"
            >
              <option value="DECISION_UNANIME">Decisión Unánime</option>
              <option value="DECISION_DIVIDIDA">Decisión Dividida</option>
              <option value="DECISION_MAYORITARIA">Decisión Mayoritaria</option>
              <option value="KO_TKO">KO / TKO</option>
              <option value="ABANDONO">Parada Técnica</option>
              <option value="EMPATE">Empate</option>
            </select>
          </div>
        </div>

        <div className="mt-3.5">
          <label className="mb-1 block text-xs font-medium text-zinc-400">
            Comentario del veredicto
          </label>
          <textarea
            rows={2}
            placeholder="Resumen breve de la puntuación..."
            value={verdictText}
            onChange={(e) => setVerdictText(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
          />
        </div>

        {feedback && (
          <div
            className={cn(
              "mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold",
              feedback.type === "ok"
                ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-200"
                : "border-rose-500/35 bg-rose-500/15 text-rose-200"
            )}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            {feedback.text}
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(false)}
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.08]"
          >
            Guardar borrador
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(true)}
            className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-zinc-950 transition hover:bg-amber-300"
          >
            Publicar tarjeta
          </button>
        </div>
      </div>
    </div>
  );
}
