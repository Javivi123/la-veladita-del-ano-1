import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVCoins(amount: number): string {
  return new Intl.NumberFormat("es-ES").format(Math.round(amount));
}

export function formatOdds(odds: number): string {
  return `${odds.toFixed(2)}x`;
}

export function formatFinishMethod(method: string | null | undefined): string {
  switch (method) {
    case "DECISION_UNANIME":
      return "Decisión Unánime";
    case "DECISION_DIVIDIDA":
      return "Decisión Dividida";
    case "DECISION_MAYORITARIA":
      return "Decisión Mayoritaria";
    case "KO_TKO":
      return "KO / TKO";
    case "ABANDONO":
      return "Abandono / Parada";
    case "EMPATE":
      return "Empate Oficial";
    default:
      return "Por determinar";
  }
}

export function formatBetMethodPick(method: string | null | undefined): string {
  switch (method) {
    case "KO_TKO":
      return "vía KO/TKO";
    case "DECISION":
      return "vía Decisión";
    default:
      return "";
  }
}

export function formatFightStatus(status: string): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (status) {
    case "PROXIMAMENTE":
      return {
        label: "PRÓXIMAMENTE",
        badgeClass: "bg-zinc-800/80 text-zinc-300 border-zinc-700",
        dotClass: "bg-zinc-400",
      };
    case "APUESTAS_ABIERTAS":
      return {
        label: "APUESTAS ABIERTAS",
        badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
        dotClass: "bg-emerald-400 animate-pulse",
      };
    case "EN_DIRECTO":
      return {
        label: "EN DIRECTO · RING",
        badgeClass: "bg-rose-600/20 text-rose-400 border-rose-500/40",
        dotClass: "bg-rose-500 animate-ping",
      };
    case "FINALIZADO":
      return {
        label: "FINALIZADO",
        badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
        dotClass: "bg-amber-400",
      };
    default:
      return {
        label: status,
        badgeClass: "bg-zinc-800 text-zinc-300 border-zinc-700",
        dotClass: "bg-zinc-400",
      };
  }
}

export function timeAgoEs(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 45) return "hace unos seg";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `hace ${diffDays} d`;
}
