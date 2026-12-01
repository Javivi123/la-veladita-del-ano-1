"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Coins,
  KeyRound,
  Radio,
  Save,
  Scale,
  Settings,
  ShieldAlert,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import {
  adminUpdateFighterAction,
  adminUpdateFightOrderAction,
  adminUpdateUserAction,
  settleFightAndPayoutAction,
  updateEventConfigAction,
  updateFightStatusAction,
} from "@/actions/admin-actions";
import { compressImageFileToDataUrl } from "@/lib/image-upload";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { fireVeladitaConfetti } from "@/components/ui/ConfettiCelebration";
import {
  cn,
  formatFightStatus,
  formatFinishMethod,
  formatVCoins,
} from "@/lib/utils";
import type {
  FightOutcome,
  FightStatus,
  FinishMethod,
  Role,
} from "@prisma/client";

interface AdminFight {
  id: string;
  slug: string;
  orderIndex: number;
  title: string;
  category: string;
  isMainEvent: boolean;
  status: FightStatus;
  isSettled: boolean;
  winnerCorner: FightOutcome | null;
  winMethod: FinishMethod | null;
  officialSummary: string | null;
  redFighter: { id: string; name: string; nickname: string };
  blueFighter: { id: string; name: string; nickname: string };
  totalPool: number;
  betsCount: number;
  scorecards: Array<{
    id: string;
    totalRed: number;
    totalBlue: number;
    winnerPick: FightOutcome;
    methodPick: FinishMethod;
    isPublished: boolean;
    verdictText: string;
    judge: { displayName: string };
  }>;
}

interface AdminFighter {
  id: string;
  slug: string;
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

interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  role: Role;
  isVip: boolean;
  balance: number;
  fighterId: string | null;
}

interface AdminConfig {
  eventName: string;
  subtitle: string;
  eventDateIso: string;
  location: string;
  roundsPerFight: number;
  restSeconds: number;
  roundDurationSeconds: number;
  rulesText: string;
  announcementBanner: string;
  streamUrl: string;
  allowFighterSelfBet: boolean;
  initialVCoins: number;
}

function suggestResultFromJudges(
  scorecards: AdminFight["scorecards"]
): { winner: FightOutcome; method: FinishMethod } {
  const published = scorecards.filter((s) => s.isPublished);
  const pool = published.length > 0 ? published : scorecards;
  if (pool.length === 0) {
    return { winner: "RED", method: "DECISION_UNANIME" };
  }

  let redVotes = 0;
  let blueVotes = 0;
  let drawVotes = 0;
  for (const c of pool) {
    if (c.winnerPick === "RED") redVotes += 1;
    else if (c.winnerPick === "BLUE") blueVotes += 1;
    else drawVotes += 1;
  }

  if (redVotes > blueVotes && redVotes >= drawVotes) {
    return {
      winner: "RED",
      method:
        blueVotes === 0 && drawVotes === 0
          ? "DECISION_UNANIME"
          : "DECISION_DIVIDIDA",
    };
  }
  if (blueVotes > redVotes && blueVotes >= drawVotes) {
    return {
      winner: "BLUE",
      method:
        redVotes === 0 && drawVotes === 0
          ? "DECISION_UNANIME"
          : "DECISION_DIVIDIDA",
    };
  }
  return { winner: "DRAW", method: "EMPATE" };
}

function toMadridDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "2026-12-12T18:00";
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
  return parts.replace(" ", "T");
}

export function AdminDashboardClient({
  fights,
  fighters,
  users,
  config,
}: {
  fights: AdminFight[];
  fighters: AdminFighter[];
  users: AdminUser[];
  config: AdminConfig;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"COMBATES" | "PELEADORES" | "USUARIOS" | "EVENTO">(
    "COMBATES"
  );
  const [toast, setToast] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  return (
    <div className="space-y-6">
      {/* Navegación por Pestañas Admin */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: "COMBATES", label: "Combates y Liquidación", icon: Radio },
          { id: "PELEADORES", label: "Peleadores y Fotos", icon: Swords },
          { id: "USUARIOS", label: "Usuarios, Roles y Claves", icon: Users },
          { id: "EVENTO", label: "Ajustes del Evento", icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider transition",
                active
                  ? "border-amber-400 bg-amber-500/20 text-amber-200"
                  : "border-white/10 bg-[#121217] text-zinc-400 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Notificación flotante */}
      {toast && (
        <div
          className={cn(
            "flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold",
            toast.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/15 text-rose-200"
          )}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          {toast.text}
        </div>
      )}

      {/* TAB 1: CONTROL EN VIVO Y LIQUIDACIÓN */}
      {tab === "COMBATES" && (
        <div className="space-y-5">
          {fights.map((fight) => (
            <AdminFightControlCard
              key={fight.id}
              fight={fight}
              disabled={isPending}
              onChangeStatus={(status) => {
                startTransition(async () => {
                  const res = await updateFightStatusAction({
                    fightId: fight.id,
                    status,
                  });
                  if (!res.ok) notify("err", res.error || "Error");
                  else {
                    notify(
                      "ok",
                      `Estado de ${fight.redFighter.name} vs ${fight.blueFighter.name} cambiado a ${status}`
                    );
                    router.refresh();
                  }
                });
              }}
              onSettle={(payload) => {
                startTransition(async () => {
                  const res = await settleFightAndPayoutAction({
                    fightId: fight.id,
                    ...payload,
                  });
                  if (!res.ok) {
                    notify("err", res.error || "Error al liquidar");
                    return;
                  }
                  fireVeladitaConfetti();
                  notify(
                    "ok",
                    `¡Combate oficializado! Repartidas ${formatVCoins(
                      res.summary?.totalPaidVCoins ?? 0
                    )} VC a ${res.summary?.winningBets ?? 0} apuestas ganadoras.`
                  );
                  router.refresh();
                });
              }}
              onSaveMeta={(meta) => {
                startTransition(async () => {
                  const res = await adminUpdateFightOrderAction({
                    fightId: fight.id,
                    ...meta,
                  });
                  if (!res.ok) notify("err", res.error || "Error");
                  else {
                    notify("ok", "Datos de cartelera del combate actualizados.");
                    router.refresh();
                  }
                });
              }}
            />
          ))}
        </div>
      )}

      {/* TAB 2: EDITOR DE PELEADORES Y FOTOS */}
      {tab === "PELEADORES" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {fighters.map((fighter) => (
            <AdminFighterEditorCard
              key={fighter.id}
              fighter={fighter}
              onSaved={(ok, msg) => {
                notify(ok ? "ok" : "err", msg);
                if (ok) router.refresh();
              }}
            />
          ))}
        </div>
      )}

      {/* TAB 3: GESTIÓN DE USUARIOS, ROLES Y CONTRASEÑAS */}
      {tab === "USUARIOS" && (
        <AdminUsersManager
          users={users}
          fighters={fighters}
          onSaved={(ok, msg) => {
            notify(ok ? "ok" : "err", msg);
            if (ok) router.refresh();
          }}
        />
      )}

      {/* TAB 4: CONFIGURACIÓN DEL EVENTO */}
      {tab === "EVENTO" && (
        <AdminEventConfigForm
          config={config}
          onSaved={(ok, msg) => {
            notify(ok ? "ok" : "err", msg);
            if (ok) router.refresh();
          }}
        />
      )}
    </div>
  );
}

function AdminFightControlCard({
  fight,
  disabled,
  onChangeStatus,
  onSettle,
  onSaveMeta,
}: {
  fight: AdminFight;
  disabled: boolean;
  onChangeStatus: (status: FightStatus) => void;
  onSettle: (p: {
    winnerCorner: FightOutcome;
    winMethod: FinishMethod;
    officialSummary: string;
  }) => void;
  onSaveMeta: (m: {
    orderIndex: number;
    title: string;
    category: string;
    isMainEvent: boolean;
  }) => void;
}) {
  const suggestion = suggestResultFromJudges(fight.scorecards);
  const [winnerCorner, setWinnerCorner] = useState<FightOutcome>(
    fight.winnerCorner ?? suggestion.winner
  );
  const [winMethod, setWinMethod] = useState<FinishMethod>(
    fight.winMethod ?? suggestion.method
  );
  const [officialSummary, setOfficialSummary] = useState<string>(
    fight.officialSummary ?? ""
  );

  const [orderIndex, setOrderIndex] = useState(fight.orderIndex);
  const [title, setTitle] = useState(fight.title);
  const [category, setCategory] = useState(fight.category);
  const [isMainEvent, setIsMainEvent] = useState(fight.isMainEvent);
  const [showMeta, setShowMeta] = useState(false);

  const statusMeta = formatFightStatus(fight.status);

  const statuses: FightStatus[] = [
    "PROXIMAMENTE",
    "APUESTAS_ABIERTAS",
    "EN_DIRECTO",
    "FINALIZADO",
  ];

  return (
    <div className="velada-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="text-xs font-bold text-amber-400">
            #{fight.orderIndex} · {fight.title}
          </span>
          <h3 className="font-display text-3xl text-white sm:text-4xl">
            {fight.redFighter.name.toUpperCase()} vs{" "}
            {fight.blueFighter.name.toUpperCase()}
          </h3>
          <p className="text-xs text-zinc-400">
            Bote acumulado:{" "}
            <strong className="font-mono text-amber-300">
              {formatVCoins(fight.totalPool)} VC
            </strong>{" "}
            ({fight.betsCount} apuestas)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMeta((s) => !s)}
            className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white"
          >
            Editar Cartel
          </button>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold uppercase",
              statusMeta.badgeClass
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", statusMeta.dotClass)} />
            {statusMeta.label}
          </span>
        </div>
      </div>

      {/* Edición opcional de orden/título */}
      {showMeta && (
        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-black/40 p-4 sm:grid-cols-5">
          <input
            type="number"
            value={orderIndex}
            onChange={(e) => setOrderIndex(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white"
            placeholder="Orden"
          />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white sm:col-span-2"
            placeholder="Título del combate"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white"
            placeholder="Categoría"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs text-amber-300">
              <input
                type="checkbox"
                checked={isMainEvent}
                onChange={(e) => setIsMainEvent(e.target.checked)}
              />
              Estelar
            </label>
            <button
              type="button"
              onClick={() =>
                onSaveMeta({ orderIndex, title, category, isMainEvent })
              }
              className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-zinc-950"
            >
              Guardar
            </button>
          </div>
        </div>
      )}

      {/* 1. Cambio de Estado en Tiempo Real */}
      <div className="mt-4">
        <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Estado del Combate en Vivo
        </span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {statuses.map((st) => {
            const active = fight.status === st;
            return (
              <button
                key={st}
                type="button"
                disabled={disabled || active}
                onClick={() => onChangeStatus(st)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-xs font-extrabold uppercase transition",
                  active
                    ? "border-amber-400 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-zinc-900 text-zinc-400 hover:border-white/25 hover:text-white"
                )}
              >
                {st.replace("_", " ")}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Vista en Directo de Tarjetas de Jueces */}
      <div className="mt-4 rounded-2xl border border-white/[0.07] bg-black/35 p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-bold text-sky-300">
            <Scale className="h-3.5 w-3.5" />
            Tarjetas de Jueces Recibidas ({fight.scorecards.length})
          </span>
          {fight.scorecards.length > 0 && !fight.isSettled && (
            <button
              type="button"
              onClick={() => {
                setWinnerCorner(suggestion.winner);
                setWinMethod(suggestion.method);
              }}
              className="text-[11px] font-bold text-amber-300 underline"
            >
              Usar cálculo sugerido de jueces
            </button>
          )}
        </div>

        {fight.scorecards.length === 0 ? (
          <p className="mt-1.5 text-xs text-zinc-500">
            Aún no hay tarjetas registradas por los jueces en este combate.
          </p>
        ) : (
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {fight.scorecards.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-zinc-900/80 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-bold text-white">
                    {c.judge.displayName}
                  </span>
                  <span
                    className={cn(
                      "ml-2 rounded px-1.5 py-0.5 text-[9px] font-bold",
                      c.isPublished
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-zinc-700 text-zinc-300"
                    )}
                  >
                    {c.isPublished ? "OFICIAL" : "BORRADOR"}
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  {c.totalRed} - {c.totalBlue} (
                  {c.winnerPick === "RED"
                    ? fight.redFighter.name
                    : c.winnerPick === "BLUE"
                    ? fight.blueFighter.name
                    : "Empate"}
                  )
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Oficializar Resultado y Liquidar V-Coins */}
      <div className="mt-4 rounded-2xl border border-amber-500/25 bg-amber-950/15 p-4">
        {fight.isSettled ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <Trophy className="h-4 w-4 text-amber-400" />
              COMBATE LIQUIDADO OFICIALMENTE · Ganador:{" "}
              {fight.winnerCorner === "RED"
                ? fight.redFighter.name
                : fight.winnerCorner === "BLUE"
                ? fight.blueFighter.name
                : "Empate"}{" "}
              ({formatFinishMethod(fight.winMethod)})
            </div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[10px] font-extrabold text-emerald-300">
              PAGOS V-COINS COMPLETADOS (IDEMPOTENTE)
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <Coins className="h-4 w-4" />
              Oficializar Ganador y Repartir V-Coins
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={winnerCorner}
                onChange={(e) => setWinnerCorner(e.target.value as FightOutcome)}
                className="rounded-xl border border-white/15 bg-[#0A0A0E] px-3 py-2.5 text-xs font-bold text-white"
              >
                <option value="RED">
                  Gana Esquina Roja ({fight.redFighter.name})
                </option>
                <option value="BLUE">
                  Gana Esquina Azul ({fight.blueFighter.name})
                </option>
                <option value="DRAW">Empate Oficial (Reembolsar)</option>
              </select>

              <select
                value={winMethod}
                onChange={(e) => setWinMethod(e.target.value as FinishMethod)}
                className="rounded-xl border border-white/15 bg-[#0A0A0E] px-3 py-2.5 text-xs font-bold text-white"
              >
                <option value="DECISION_UNANIME">Decisión Unánime</option>
                <option value="DECISION_DIVIDIDA">Decisión Dividida</option>
                <option value="DECISION_MAYORITARIA">Decisión Mayoritaria</option>
                <option value="KO_TKO">KO / TKO</option>
                <option value="ABANDONO">Abandono</option>
                <option value="EMPATE">Empate</option>
              </select>

              <input
                type="text"
                placeholder="Nota oficial opcional..."
                value={officialSummary}
                onChange={(e) => setOfficialSummary(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0A0A0E] px-3 py-2.5 text-xs text-white"
              />
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onSettle({ winnerCorner, winMethod, officialSummary })
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 py-3 text-xs font-black uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
            >
              <Trophy className="h-4 w-4" />
              Oficializar Resultado y Liquidar Apuestas
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminFighterEditorCard({
  fighter,
  onSaved,
}: {
  fighter: AdminFighter;
  onSaved: (ok: boolean, msg: string) => void;
}) {
  const [name, setName] = useState(fighter.name);
  const [nickname, setNickname] = useState(fighter.nickname);
  const [photoUrl, setPhotoUrl] = useState(fighter.photoUrl);
  const [weightKg, setWeightKg] = useState(fighter.weightKg);
  const [heightCm, setHeightCm] = useState(fighter.heightCm);
  const [reachCm, setReachCm] = useState(fighter.reachCm);
  const [age, setAge] = useState(fighter.age);
  const [stance, setStance] = useState(fighter.stance);
  const [style, setStyle] = useState(fighter.style);
  const [cornerCoach, setCornerCoach] = useState(fighter.cornerCoach);
  const [quote, setQuote] = useState(fighter.quote);
  const [isPending, startTransition] = useTransition();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setPhotoUrl(dataUrl);
    } catch {
      onSaved(false, "No se pudo comprimir la foto.");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await adminUpdateFighterAction({
        fighterId: fighter.id,
        name,
        nickname,
        photoUrl,
        weightKg,
        heightCm,
        reachCm,
        age,
        stance,
        style,
        cornerCoach,
        quote,
      });
      if (!res.ok) onSaved(false, res.error || "Error");
      else onSaved(true, `Perfil de ${name} actualizado correctamente.`);
    });
  };

  return (
    <form onSubmit={handleSave} className="velada-card rounded-3xl p-5">
      <div className="flex items-start gap-4">
        <div className="flex flex-col items-center">
          <div className="h-28 w-24 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0E] p-1">
            <FighterPortrait
              src={photoUrl}
              alt={name}
              className="h-full w-full"
            />
          </div>
          <label className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-200">
            <Camera className="h-3 w-3" />
            Subir Foto
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400">
                Nombre
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400">
                Apodo
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            <div>
              <label className="text-[10px] text-zinc-400">Peso kg</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2 py-1 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400">Alt cm</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2 py-1 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400">Alc cm</label>
              <input
                type="number"
                value={reachCm}
                onChange={(e) => setReachCm(Number(e.target.value))}
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2 py-1 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400">Edad</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2 py-1 font-mono text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={stance}
              onChange={(e) => setStance(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-xs text-white"
            >
              <option value="Diestro">Diestro</option>
              <option value="Zurdo">Zurdo</option>
              <option value="Ambidiestro">Ambidiestro</option>
              <option value="Ambidiestra">Ambidiestra</option>
            </select>
            <input
              type="text"
              placeholder="Estilo de boxeo"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Esquina / Coach"
              value={cornerCoach}
              onChange={(e) => setCornerCoach(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              placeholder="URL foto (/fighters/x.png)"
              value={photoUrl.startsWith("data:") ? "" : photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-2.5 py-1.5 text-xs text-zinc-300"
            />
          </div>
        </div>
      </div>

      <textarea
        rows={2}
        value={quote}
        onChange={(e) => setQuote(e.target.value)}
        placeholder="Frase de presentación..."
        className="mt-3 w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-zinc-200"
      />

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold uppercase text-zinc-950"
        >
          <Save className="h-3.5 w-3.5" />
          Guardar {name}
        </button>
      </div>
    </form>
  );
}

function AdminUsersManager({
  users,
  fighters,
  onSaved,
}: {
  users: AdminUser[];
  fighters: AdminFighter[];
  onSaved: (ok: boolean, msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(query.toLowerCase()) ||
      u.displayName.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="velada-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h3 className="font-display text-3xl text-white">
            GESTIÓN DE CUENTAS, ROLES Y RESET DE CONTRASEÑAS
          </h3>
          <p className="text-xs text-zinc-400">
            Cambia roles (USER / FIGHTER / JUDGE / ADMIN), asigna perfiles de peleador o resetea claves olvidadas
          </p>
        </div>

        <input
          type="text"
          placeholder="Buscar amigo o usuario..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400"
        />
      </div>

      <div className="mt-4 space-y-3">
        {filtered.map((u) => (
          <AdminUserRow
            key={u.id}
            user={u}
            fighters={fighters}
            onSaved={onSaved}
          />
        ))}
      </div>
    </div>
  );
}

function AdminUserRow({
  user,
  fighters,
  onSaved,
}: {
  user: AdminUser;
  fighters: AdminFighter[];
  onSaved: (ok: boolean, msg: string) => void;
}) {
  const [role, setRole] = useState<Role>(user.role);
  const [isVip, setIsVip] = useState<boolean>(user.isVip);
  const [fighterId, setFighterId] = useState<string>(user.fighterId ?? "NONE");
  const [balance, setBalance] = useState<number>(user.balance);
  const [newPassword, setNewPassword] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      const res = await adminUpdateUserAction({
        targetUserId: user.id,
        role,
        isVip,
        fighterId: fighterId === "NONE" ? null : fighterId,
        balanceOverride: balance,
        newPassword: newPassword.trim() || undefined,
      });

      if (!res.ok) {
        onSaved(false, res.error || "Error al actualizar usuario");
        return;
      }

      setNewPassword("");
      onSaved(true, `Usuario @${user.username} actualizado.`);
    });
  };

  return (
    <div className="grid grid-cols-1 items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-[#0B0B10] p-3.5 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-white">
            {user.displayName}
          </span>
          <RoleBadge role={role} isVip={isVip} />
        </div>
        <span className="text-[11px] text-zinc-500">@{user.username}</span>
      </div>

      <div className="lg:col-span-2">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          className="w-full rounded-lg border border-white/12 bg-[#070709] px-2.5 py-2 text-xs font-bold text-white"
        >
          <option value="USER">USER (Apostador)</option>
          <option value="FIGHTER">FIGHTER (Peleador)</option>
          <option value="JUDGE">JUDGE (Juez)</option>
          <option value="ADMIN">ADMIN (Organizador)</option>
        </select>
      </div>

      <div className="lg:col-span-2">
        <select
          value={fighterId}
          onChange={(e) => setFighterId(e.target.value)}
          className="w-full rounded-lg border border-white/12 bg-[#070709] px-2.5 py-2 text-xs text-zinc-200"
        >
          <option value="NONE">Sin perfil peleador</option>
          {fighters.map((f) => (
            <option key={f.id} value={f.id}>
              Peleador: {f.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2 lg:col-span-2">
        <input
          type="number"
          value={balance}
          onChange={(e) => setBalance(Number(e.target.value))}
          className="w-24 rounded-lg border border-white/12 bg-[#070709] px-2.5 py-2 font-mono text-xs text-amber-300"
          title="Saldo V-Coins"
        />
        <label className="flex items-center gap-1 text-xs font-bold text-amber-300">
          <input
            type="checkbox"
            checked={isVip}
            onChange={(e) => setIsVip(e.target.checked)}
          />
          VIP
        </label>
      </div>

      <div className="relative lg:col-span-2">
        <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Nueva clave..."
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-white/12 bg-[#070709] py-2 pl-8 pr-2 text-xs text-white"
        />
      </div>

      <div className="lg:col-span-1">
        <button
          type="button"
          disabled={isPending}
          onClick={handleSave}
          className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-xs font-extrabold text-zinc-950 hover:brightness-110 disabled:opacity-50"
        >
          OK
        </button>
      </div>
    </div>
  );
}

function AdminEventConfigForm({
  config,
  onSaved,
}: {
  config: AdminConfig;
  onSaved: (ok: boolean, msg: string) => void;
}) {
  const [eventName, setEventName] = useState(config.eventName);
  const [subtitle, setSubtitle] = useState(config.subtitle);
  const [eventDateLocal, setEventDateLocal] = useState(() =>
    toMadridDatetimeLocal(config.eventDateIso)
  );
  const [location, setLocation] = useState(config.location);
  const [roundsPerFight, setRoundsPerFight] = useState(config.roundsPerFight);
  const [restSeconds, setRestSeconds] = useState(config.restSeconds);
  const [roundDurationSeconds, setRoundDurationSeconds] = useState(
    config.roundDurationSeconds
  );
  const [rulesText, setRulesText] = useState(config.rulesText);
  const [announcementBanner, setAnnouncementBanner] = useState(
    config.announcementBanner
  );
  const [streamUrl, setStreamUrl] = useState(config.streamUrl);
  const [allowFighterSelfBet, setAllowFighterSelfBet] = useState(
    config.allowFighterSelfBet
  );
  const [initialVCoins, setInitialVCoins] = useState(config.initialVCoins);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      // Interpretar hora local CET (+01:00) si no incluye zona
      const isoWithZone = eventDateLocal.includes("+")
        ? eventDateLocal
        : `${eventDateLocal}:00+01:00`;

      const res = await updateEventConfigAction({
        eventName,
        subtitle,
        eventDateIso: isoWithZone,
        location,
        roundsPerFight,
        restSeconds,
        roundDurationSeconds,
        rulesText,
        announcementBanner,
        streamUrl,
        allowFighterSelfBet,
        initialVCoins,
      });

      if (!res.ok) onSaved(false, res.error || "Error al guardar");
      else onSaved(true, "Configuración global del evento actualizada.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="velada-card rounded-3xl p-6 space-y-4">
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        <ShieldAlert className="h-5 w-5 text-amber-400" />
        <h3 className="font-display text-3xl text-white">
          AJUSTES GLOBALES DE LA VELADITA
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
            Nombre del Evento
          </label>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
            Ubicación Oficial (Texto Público)
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
            Fecha y Hora Oficial (CET)
          </label>
          <input
            type="datetime-local"
            value={eventDateLocal}
            onChange={(e) => setEventDateLocal(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 font-mono text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
            Subtítulo
          </label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
            Asaltos / Pelea
          </label>
          <input
            type="number"
            value={roundsPerFight}
            onChange={(e) => setRoundsPerFight(Number(e.target.value))}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2 font-mono text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
            Descanso (seg)
          </label>
          <input
            type="number"
            value={restSeconds}
            onChange={(e) => setRestSeconds(Number(e.target.value))}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2 font-mono text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
            Duración Round (s)
          </label>
          <input
            type="number"
            value={roundDurationSeconds}
            onChange={(e) => setRoundDurationSeconds(Number(e.target.value))}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2 font-mono text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-400">
            V-Coins Iniciales
          </label>
          <input
            type="number"
            value={initialVCoins}
            onChange={(e) => setInitialVCoins(Number(e.target.value))}
            className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3 py-2 font-mono text-sm text-amber-300"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
          Banner Superior de Anuncio en Vivo
        </label>
        <input
          type="text"
          value={announcementBanner}
          onChange={(e) => setAnnouncementBanner(e.target.value)}
          className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
          Reglas Oficiales Mostradas en Home
        </label>
        <textarea
          rows={2}
          value={rulesText}
          onChange={(e) => setRulesText(e.target.value)}
          className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-zinc-400">
          Enlace Opcional a Stream en Directo (Twitch / YouTube / Instagram)
        </label>
        <input
          type="url"
          placeholder="https://..."
          value={streamUrl}
          onChange={(e) => setStreamUrl(e.target.value)}
          className="w-full rounded-xl border border-white/12 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-zinc-200">
        <input
          type="checkbox"
          checked={allowFighterSelfBet}
          onChange={(e) => setAllowFighterSelfBet(e.target.checked)}
          className="h-4 w-4 accent-amber-400"
        />
        <span>
          <strong>Permitir auto-apuesta de peleadores (solo a su propia victoria):</strong>{" "}
          Por defecto desactivado (bloquea cualquier apuesta en su propio combate para máxima deportividad).
        </span>
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-950 shadow-lg"
        >
          <Save className="h-4 w-4" />
          Guardar Ajustes Globales
        </button>
      </div>
    </form>
  );
}
