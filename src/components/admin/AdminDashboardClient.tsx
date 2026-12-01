"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, CheckCircle2, KeyRound, Trophy } from "lucide-react";
import {
  adminUpdateFighterAction,
  adminUpdateUserAction,
  settleFightAndPayoutAction,
  updateEventConfigAction,
  updateFightStatusAction,
} from "@/actions/admin-actions";
import { compressImageFileToDataUrl } from "@/lib/image-upload";
import { FighterPortrait } from "@/components/ui/FighterPortrait";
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
  for (const c of pool) {
    if (c.winnerPick === "RED") redVotes += 1;
    else if (c.winnerPick === "BLUE") blueVotes += 1;
  }

  if (redVotes > blueVotes) {
    return {
      winner: "RED",
      method: blueVotes === 0 ? "DECISION_UNANIME" : "DECISION_DIVIDIDA",
    };
  }
  if (blueVotes > redVotes) {
    return {
      winner: "BLUE",
      method: redVotes === 0 ? "DECISION_UNANIME" : "DECISION_DIVIDIDA",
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
  const [tab, setTab] = useState<"COMBATES" | "PELEADORES" | "USUARIOS">(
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
    }, 4500);
  };

  return (
    <div className="space-y-5">
      {/* Pestañas */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: "COMBATES", label: "Combates" },
          { id: "PELEADORES", label: "Peleadores y Fotos" },
          { id: "USUARIOS", label: "Usuarios y Evento" },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={cn(
                "shrink-0 rounded-xl border px-4 py-2 text-xs font-bold uppercase tracking-wider transition",
                active
                  ? "border-amber-400 bg-amber-500/20 text-amber-200"
                  : "border-white/10 bg-[#111116] text-zinc-400 hover:text-white"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {toast && (
        <div
          className={cn(
            "flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold",
            toast.type === "ok"
              ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/15 text-rose-200"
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

      {tab === "COMBATES" && (
        <div className="space-y-4">
          {fights.map((fight) => (
            <AdminFightCard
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
                    notify("ok", "Estado actualizado.");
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
                    `Combate liquidado: ${formatVCoins(
                      res.summary?.totalPaidVCoins ?? 0
                    )} PTS repartidos.`
                  );
                  router.refresh();
                });
              }}
            />
          ))}
        </div>
      )}

      {tab === "PELEADORES" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {fighters.map((fighter) => (
            <AdminFighterCard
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

      {tab === "USUARIOS" && (
        <div className="space-y-6">
          <AdminEventSettings
            config={config}
            onSaved={(ok, msg) => {
              notify(ok ? "ok" : "err", msg);
              if (ok) router.refresh();
            }}
          />

          <AdminUsersList
            users={users}
            fighters={fighters}
            onSaved={(ok, msg) => {
              notify(ok ? "ok" : "err", msg);
              if (ok) router.refresh();
            }}
          />
        </div>
      )}
    </div>
  );
}

function AdminFightCard({
  fight,
  disabled,
  onChangeStatus,
  onSettle,
}: {
  fight: AdminFight;
  disabled: boolean;
  onChangeStatus: (status: FightStatus) => void;
  onSettle: (p: {
    winnerCorner: FightOutcome;
    winMethod: FinishMethod;
  }) => void;
}) {
  const suggestion = suggestResultFromJudges(fight.scorecards);
  const [winnerCorner, setWinnerCorner] = useState<FightOutcome>(
    fight.winnerCorner ?? suggestion.winner
  );
  const [winMethod, setWinMethod] = useState<FinishMethod>(
    fight.winMethod ?? suggestion.method
  );

  const statusMeta = formatFightStatus(fight.status);
  const statuses: Array<{ id: FightStatus; label: string }> = [
    { id: "PROXIMAMENTE", label: "Próximamente" },
    { id: "APUESTAS_ABIERTAS", label: "Mercado Abierto" },
    { id: "EN_DIRECTO", label: "En Directo" },
    { id: "FINALIZADO", label: "Finalizado" },
  ];

  return (
    <div className="velada-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3.5">
        <div>
          <span className="text-xs text-zinc-400">{fight.title}</span>
          <h3 className="font-display text-2xl text-white sm:text-3xl">
            {fight.redFighter.name.toUpperCase()} vs{" "}
            {fight.blueFighter.name.toUpperCase()}
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs text-zinc-400">
            {formatVCoins(fight.totalPool)} PTS ({fight.betsCount})
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
              statusMeta.badgeClass
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
            {statusMeta.label}
          </span>
        </div>
      </div>

      {/* Estados */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {statuses.map((st) => {
          const active = fight.status === st.id;
          return (
            <button
              key={st.id}
              type="button"
              disabled={disabled || active}
              onClick={() => onChangeStatus(st.id)}
              className={cn(
                "rounded-xl border py-2 text-xs font-semibold transition",
                active
                  ? "border-amber-400 bg-amber-500/20 text-amber-200"
                  : "border-white/10 bg-black/30 text-zinc-400 hover:text-white"
              )}
            >
              {st.label}
            </button>
          );
        })}
      </div>

      {/* Tarjetas recibidas */}
      {fight.scorecards.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {fight.scorecards.map((c) => (
            <span
              key={c.id}
              className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-zinc-300"
            >
              {c.judge.displayName}:{" "}
              <strong className="font-mono text-amber-300">
                {c.totalRed}-{c.totalBlue}
              </strong>
            </span>
          ))}
        </div>
      )}

      {/* Liquidación */}
      <div className="mt-4 border-t border-white/[0.06] pt-3.5">
        {fight.isSettled ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <Trophy className="h-4 w-4 text-amber-400" />
            Resultado liquidado:{" "}
            {fight.winnerCorner === "RED"
              ? fight.redFighter.name
              : fight.winnerCorner === "BLUE"
              ? fight.blueFighter.name
              : "Empate"}{" "}
            · {formatFinishMethod(fight.winMethod)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              value={winnerCorner}
              onChange={(e) => setWinnerCorner(e.target.value as FightOutcome)}
              className="rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 text-xs font-semibold text-white"
            >
              <option value="RED">Gana {fight.redFighter.name}</option>
              <option value="BLUE">Gana {fight.blueFighter.name}</option>
              <option value="DRAW">Empate (Reembolsar)</option>
            </select>

            <select
              value={winMethod}
              onChange={(e) => setWinMethod(e.target.value as FinishMethod)}
              className="rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 text-xs font-semibold text-white"
            >
              <option value="DECISION_UNANIME">Decisión Unánime</option>
              <option value="DECISION_DIVIDIDA">Decisión Dividida</option>
              <option value="DECISION_MAYORITARIA">Decisión Mayoritaria</option>
              <option value="KO_TKO">KO / TKO</option>
              <option value="ABANDONO">Parada Técnica</option>
              <option value="EMPATE">Empate</option>
            </select>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onSettle({ winnerCorner, winMethod })}
              className="rounded-xl bg-amber-400 py-2 text-xs font-extrabold uppercase tracking-wider text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              Oficializar y Liquidar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminFighterCard({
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
  const [stance, setStance] = useState(fighter.stance);
  const [style, setStyle] = useState(fighter.style);
  const [quote, setQuote] = useState(fighter.quote);
  const [isPending, startTransition] = useTransition();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setPhotoUrl(dataUrl);
    } catch {
      onSaved(false, "No se pudo procesar la foto.");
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
        age: fighter.age,
        stance,
        style,
        cornerCoach: fighter.cornerCoach,
        quote,
      });
      if (!res.ok) onSaved(false, res.error || "Error");
      else onSaved(true, `${name} actualizado.`);
    });
  };

  return (
    <form onSubmit={handleSave} className="velada-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-start gap-3.5">
        <div className="flex flex-col items-center">
          <div className="h-24 w-20 overflow-hidden rounded-xl border border-white/10 bg-[#09090D] p-1">
            <FighterPortrait
              src={photoUrl}
              alt={name}
              className="h-full w-full"
            />
          </div>
          <label className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-zinc-200 hover:bg-white/[0.08]">
            <Camera className="h-3 w-3 text-amber-400" />
            Foto
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex-1 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre"
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2.5 py-1.5 text-xs font-semibold text-white"
            />
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Apodo"
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              title="Peso kg"
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 font-mono text-xs text-white"
            />
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              title="Altura cm"
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 font-mono text-xs text-white"
            />
            <input
              type="number"
              value={reachCm}
              onChange={(e) => setReachCm(Number(e.target.value))}
              title="Alcance cm"
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 font-mono text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={stance}
              onChange={(e) => setStance(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 text-xs text-white"
            >
              <option value="Diestro">Diestro</option>
              <option value="Zurdo">Zurdo</option>
              <option value="Ambidiestro">Ambidiestro</option>
              <option value="Ambidiestra">Ambidiestra</option>
            </select>
            <input
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="Estilo"
              className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex gap-2">
        <input
          type="text"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Frase..."
          className="flex-1 rounded-lg border border-white/10 bg-[#09090D] px-2.5 py-1.5 text-xs text-zinc-200"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-300"
        >
          Guardar
        </button>
      </div>
    </form>
  );
}

function AdminEventSettings({
  config,
  onSaved,
}: {
  config: AdminConfig;
  onSaved: (ok: boolean, msg: string) => void;
}) {
  const [eventName, setEventName] = useState(config.eventName);
  const [location, setLocation] = useState(config.location);
  const [eventDateLocal, setEventDateLocal] = useState(() =>
    toMadridDatetimeLocal(config.eventDateIso)
  );
  const [initialVCoins, setInitialVCoins] = useState(config.initialVCoins);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const isoWithZone = eventDateLocal.includes("+")
        ? eventDateLocal
        : `${eventDateLocal}:00+01:00`;

      const res = await updateEventConfigAction({
        eventName,
        subtitle: config.subtitle,
        eventDateIso: isoWithZone,
        location,
        roundsPerFight: config.roundsPerFight,
        restSeconds: config.restSeconds,
        roundDurationSeconds: config.roundDurationSeconds,
        rulesText: config.rulesText,
        announcementBanner: "",
        streamUrl: config.streamUrl,
        allowFighterSelfBet: config.allowFighterSelfBet,
        initialVCoins,
      });

      if (!res.ok) onSaved(false, res.error || "Error");
      else onSaved(true, "Ajustes del evento guardados.");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="velada-card rounded-2xl p-5">
      <h3 className="font-display border-b border-white/[0.07] pb-3 text-xl text-white sm:text-2xl">
        DATOS DEL EVENTO
      </h3>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Evento</label>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 text-xs text-white sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-400">Ubicación</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 text-xs text-white sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-400">Fecha (CET)</label>
          <input
            type="datetime-local"
            value={eventDateLocal}
            onChange={(e) => setEventDateLocal(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 font-mono text-xs text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-400">PTS Iniciales</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={initialVCoins}
              onChange={(e) => setInitialVCoins(Number(e.target.value))}
              className="w-full rounded-xl border border-white/12 bg-[#09090D] px-3 py-2 font-mono text-xs text-white"
            />
            <button
              type="submit"
              disabled={isPending}
              className="shrink-0 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function AdminUsersList({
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
    <div className="velada-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3.5">
        <h3 className="font-display text-xl text-white sm:text-2xl">
          USUARIOS ({users.length})
        </h3>

        <input
          type="text"
          placeholder="Buscar usuario..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-xl border border-white/12 bg-[#09090D] px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
        />
      </div>

      <div className="mt-3 space-y-2">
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
  const [fighterId, setFighterId] = useState<string>(user.fighterId ?? "NONE");
  const [balance, setBalance] = useState<number>(user.balance);
  const [newPassword, setNewPassword] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      const res = await adminUpdateUserAction({
        targetUserId: user.id,
        role,
        isVip: user.isVip,
        fighterId: fighterId === "NONE" ? null : fighterId,
        balanceOverride: balance,
        newPassword: newPassword.trim() || undefined,
      });

      if (!res.ok) {
        onSaved(false, res.error || "Error");
        return;
      }

      setNewPassword("");
      onSaved(true, `Usuario @${user.username} guardado.`);
    });
  };

  return (
    <div className="grid grid-cols-1 items-center gap-2 rounded-xl border border-white/[0.06] bg-black/30 p-3 sm:grid-cols-12">
      <div className="sm:col-span-3">
        <span className="block text-xs font-semibold text-white">
          {user.displayName}
        </span>
        <span className="text-[11px] text-zinc-500">@{user.username}</span>
      </div>

      <div className="sm:col-span-2">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 text-xs text-white"
        >
          <option value="USER">USER</option>
          <option value="FIGHTER">FIGHTER</option>
          <option value="JUDGE">JUDGE</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </div>

      <div className="sm:col-span-3">
        <select
          value={fighterId}
          onChange={(e) => setFighterId(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 text-xs text-zinc-300"
        >
          <option value="NONE">Sin peleador</option>
          {fighters.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-1">
        <input
          type="number"
          value={balance}
          onChange={(e) => setBalance(Number(e.target.value))}
          className="w-full rounded-lg border border-white/10 bg-[#09090D] px-2 py-1.5 font-mono text-xs text-amber-300"
          title="Saldo PTS"
        />
      </div>

      <div className="relative sm:col-span-2">
        <KeyRound className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Nueva clave"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-[#09090D] py-1.5 pl-6 pr-2 text-xs text-white"
        />
      </div>

      <div className="sm:col-span-1">
        <button
          type="button"
          disabled={isPending}
          onClick={handleSave}
          className="w-full rounded-lg bg-emerald-500 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
        >
          OK
        </button>
      </div>
    </div>
  );
}
