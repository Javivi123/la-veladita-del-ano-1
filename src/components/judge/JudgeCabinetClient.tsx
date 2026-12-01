"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Scale,
  Send,
  Timer,
} from "lucide-react";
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
  { label: "10 - 8 Roja", r: 10, b: 8 },
  { label: "10 - 9 Roja", r: 10, b: 9 },
  { label: "10 - 10", r: 10, b: 10 },
  { label: "9 - 10 Azul", r: 9, b: 10 },
  { label: "8 - 10 Azul", r: 8, b: 10 },
];

export function JudgeCabinetClient({
  fights,
  roundDurationSeconds,
  restSeconds,
}: {
  fights: JudgeFightItem[];
  roundDurationSeconds: number;
  restSeconds: number;
}) {
  const router = useRouter();
  const initialFight =
    fights.find((f) => f.status === "EN_DIRECTO") ?? fights[0];
  const [selectedFightId, setSelectedFightId] = useState<string>(
    initialFight?.id ?? ""
  );

  const fight =
    fights.find((f) => f.id === selectedFightId) ?? fights[0] ?? null;

  // Estados del formulario por combate seleccionado
  const [rounds, setRounds] = useState([
    { red: 10, blue: 9 },
    { red: 10, blue: 9 },
    { red: 10, blue: 9 },
    { red: 10, blue: 9 },
  ]);
  const [winnerPick, setWinnerPick] = useState<FightOutcome>("RED");
  const [methodPick, setMethodPick] =
    useState<FinishMethod>("DECISION_UNANIME");
  const [bestMoment, setBestMoment] = useState<string>("");
  const [verdictText, setVerdictText] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Cronómetro auxiliar de mesa para Jueces (Round / Descanso 45s)
  const [timerMode, setTimerMode] = useState<"ROUND" | "REST">("ROUND");
  const [secondsLeft, setSecondsLeft] = useState<number>(roundDurationSeconds);
  const [running, setRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  // Cargar datos cuando el juez cambia de combate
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
      setBestMoment(card.bestMoment || "");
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
      setBestMoment("");
      setVerdictText("");
    }
  }, [fight]);

  if (!fight) {
    return null;
  }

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

    // Sugerir automáticamente el ganador según la suma de puntos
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
        bestMoment,
        verdictText,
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
        text: publish
          ? "✓ Tarjeta Oficial PUBLICADA y firmada. Quedará visible públicamente en cuanto el combate finalice."
          : "Borrador guardado correctamente en tu mesa.",
      });
      router.refresh();
    });
  };

  const timerMin = Math.floor(secondsLeft / 60);
  const timerSec = secondsLeft % 60;

  return (
    <div className="space-y-6">
      {/* Selector rápido de Combate (1 toque en móvil/tablet) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {fights.map((f) => {
          const active = f.id === fight.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFightId(f.id)}
              className={cn(
                "shrink-0 rounded-2xl border px-4 py-2.5 text-left transition",
                active
                  ? "border-sky-400 bg-sky-500/20 text-white"
                  : "border-white/10 bg-[#121217] text-zinc-400 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase">
                <span>Combate {f.orderIndex}</span>
                {f.existingCard?.isPublished ? (
                  <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-emerald-300">
                    PUBLICADA
                  </span>
                ) : f.existingCard ? (
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">
                    BORRADOR
                  </span>
                ) : null}
              </div>
              <div className="font-display text-xl">
                {f.redFighter.name.toUpperCase()} vs{" "}
                {f.blueFighter.name.toUpperCase()}
              </div>
            </button>
          );
        })}
      </div>

      {/* Cronómetro Auxiliar de Mesa para el Juez */}
      <div className="velada-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <Timer className="h-5 w-5 text-amber-400" />
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
              Cronómetro Auxiliar Ringside
            </span>
            <span className="font-mono text-2xl font-black text-white">
              {String(timerMin).padStart(2, "0")}:
              {String(timerSec).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTimerMode("ROUND");
              setSecondsLeft(roundDurationSeconds);
            }}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-xs font-bold",
              timerMode === "ROUND"
                ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                : "border-white/10 text-zinc-400"
            )}
          >
            Asalto ({Math.round(roundDurationSeconds / 60)}m)
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTimerMode("REST");
              setSecondsLeft(restSeconds);
            }}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-xs font-bold",
              timerMode === "REST"
                ? "border-sky-400/50 bg-sky-500/15 text-sky-200"
                : "border-white/10 text-zinc-400"
            )}
          >
            Descanso ({restSeconds}s)
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-zinc-950"
          >
            {running ? (
              <>
                <Pause className="h-3.5 w-3.5" /> Pausar
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> Iniciar
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(
                timerMode === "ROUND" ? roundDurationSeconds : restSeconds
              );
            }}
            className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:text-white"
            title="Reiniciar reloj"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* TARJETA OFICIAL DE PUNTUACIÓN */}
      <div className="velada-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
              {fight.title} · {formatFightStatus(fight.status).label}
            </span>
            <h2 className="font-display text-4xl text-white">
              {fight.redFighter.name.toUpperCase()} vs{" "}
              {fight.blueFighter.name.toUpperCase()}
            </h2>
          </div>

          {/* Marcador Total Automático */}
          <div className="flex items-center gap-3 rounded-2xl border border-amber-500/35 bg-black/50 px-4 py-2.5">
            <div className="text-center">
              <span className="block text-[10px] font-bold uppercase text-rose-400">
                {fight.redFighter.name}
              </span>
              <span className="font-display text-4xl leading-none text-white">
                {totalRed}
              </span>
            </div>
            <span className="font-display text-2xl text-zinc-500">-</span>
            <div className="text-center">
              <span className="block text-[10px] font-bold uppercase text-blue-400">
                {fight.blueFighter.name}
              </span>
              <span className="font-display text-4xl leading-none text-white">
                {totalBlue}
              </span>
            </div>
          </div>
        </div>

        {/* Puntuación Round 1 -> Round 4 con botones de un toque */}
        <div className="mt-5 space-y-4">
          {rounds.map((round, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/[0.08] bg-[#0B0B10] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-2xl text-amber-300">
                  ROUND {idx + 1}
                </span>

                {/* Controles manuales finos + marcador del round */}
                <div className="flex items-center gap-3 font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-rose-400">
                      {fight.redFighter.name}:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRoundPair(idx, round.red - 1, round.blue)
                      }
                      className="h-7 w-7 rounded-lg border border-white/15 bg-zinc-900 text-sm font-bold text-white"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-lg font-black text-rose-300">
                      {round.red}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRoundPair(idx, round.red + 1, round.blue)
                      }
                      className="h-7 w-7 rounded-lg border border-white/15 bg-zinc-900 text-sm font-bold text-white"
                    >
                      +
                    </button>
                  </div>

                  <span className="text-zinc-600">:</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRoundPair(idx, round.red, round.blue - 1)
                      }
                      className="h-7 w-7 rounded-lg border border-white/15 bg-zinc-900 text-sm font-bold text-white"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-lg font-black text-blue-300">
                      {round.blue}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRoundPair(idx, round.red, round.blue + 1)
                      }
                      className="h-7 w-7 rounded-lg border border-white/15 bg-zinc-900 text-sm font-bold text-white"
                    >
                      +
                    </button>
                    <span className="text-xs font-bold text-blue-400">
                      :{fight.blueFighter.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Botones rápidos de 1 toque */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {ROUND_PRESETS.map((preset) => {
                  const selected =
                    round.red === preset.r && round.blue === preset.b;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setRoundPair(idx, preset.r, preset.b)}
                      className={cn(
                        "rounded-xl border py-2 text-xs font-extrabold transition",
                        selected
                          ? "border-amber-400 bg-amber-500/20 text-amber-200"
                          : "border-white/10 bg-zinc-900/80 text-zinc-300 hover:bg-white/10"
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

        {/* Selección de Ganador y Método */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Ganador en tu Tarjeta
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setWinnerPick("RED")}
                className={cn(
                  "rounded-xl border py-2.5 text-xs font-extrabold transition",
                  winnerPick === "RED"
                    ? "border-rose-500 bg-rose-600/25 text-rose-200"
                    : "border-white/10 bg-zinc-900 text-zinc-400"
                )}
              >
                Roja ({fight.redFighter.name})
              </button>
              <button
                type="button"
                onClick={() => setWinnerPick("DRAW")}
                className={cn(
                  "rounded-xl border py-2.5 text-xs font-extrabold transition",
                  winnerPick === "DRAW"
                    ? "border-amber-400 bg-amber-500/25 text-amber-200"
                    : "border-white/10 bg-zinc-900 text-zinc-400"
                )}
              >
                Empate
              </button>
              <button
                type="button"
                onClick={() => setWinnerPick("BLUE")}
                className={cn(
                  "rounded-xl border py-2.5 text-xs font-extrabold transition",
                  winnerPick === "BLUE"
                    ? "border-blue-500 bg-blue-600/25 text-blue-200"
                    : "border-white/10 bg-zinc-900 text-zinc-400"
                )}
              >
                Azul ({fight.blueFighter.name})
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Método Oficial
            </label>
            <select
              value={methodPick}
              onChange={(e) => setMethodPick(e.target.value as FinishMethod)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-sky-400"
            >
              <option value="DECISION_UNANIME">Decisión Unánime</option>
              <option value="DECISION_DIVIDIDA">Decisión Dividida</option>
              <option value="DECISION_MAYORITARIA">Decisión Mayoritaria</option>
              <option value="KO_TKO">KO / TKO</option>
              <option value="ABANDONO">Abandono / Parada</option>
              <option value="EMPATE">Empate</option>
            </select>
          </div>
        </div>

        {/* Mejor Momento + Veredicto y Análisis Libre */}
        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Mejor Golpe / Momento Clave del Combate (Opcional)
            </label>
            <input
              type="text"
              maxLength={180}
              placeholder="Ej: Derecha cruzada al contragolpe en el final del Round 3"
              value={bestMoment}
              onChange={(e) => setBestMoment(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Veredicto y Análisis Oficial del Juez
            </label>
            <textarea
              rows={3}
              placeholder="Explica por qué se lleva el combate: control del centro del ring, efectividad de golpes limpios, defensa..."
              value={verdictText}
              onChange={(e) => setVerdictText(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
            />
          </div>
        </div>

        {feedback && (
          <div
            className={cn(
              "mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold",
              feedback.type === "ok"
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/15 text-rose-200"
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

        {/* Botones: Guardar Borrador vs Publicar Tarjeta Oficial */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-amber-400" />
            Guardar Borrador
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_0_25px_rgba(14,165,233,0.35)] transition hover:brightness-110 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <Scale className="h-4 w-4" />
            Publicar Tarjeta Oficial
          </button>
        </div>
      </div>
    </div>
  );
}
