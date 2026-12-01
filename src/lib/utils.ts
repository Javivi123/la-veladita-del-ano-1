import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVCoins(amount: number): string {
  return new Intl.NumberFormat("es-ES").format(Math.round(amount));
}

export function formatOdds(odds: number): string {
  return odds.toFixed(2);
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
      return "Parada Técnica";
    case "EMPATE":
      return "Empate";
    default:
      return " Oficial";
  }
}

export function formatBetMethodPick(method: string | null | undefined): string {
  switch (method) {
    case "KO_TKO":
      return "KO/TKO";
    case "DECISION":
      return "Decisión";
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
        label: "Próximamente",
        badgeClass: "bg-zinc-800/80 text-zinc-300 border-zinc-700/80",
        dotClass: "bg-zinc-400",
      };
    case "APUESTAS_ABIERTAS":
      return {
        label: "Mercado Abierto",
        badgeClass: "bg-emerald-500/12 text-emerald-400 border-emerald-500/25",
        dotClass: "bg-emerald-400 animate-pulse",
      };
    case "EN_DIRECTO":
      return {
        label: "En Directo",
        badgeClass: "bg-rose-600/20 text-rose-300 border-rose-500/40",
        dotClass: "bg-rose-500 animate-ping",
      };
    case "FINALIZADO":
      return {
        label: "Finalizado",
        badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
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
  if (diffSec < 45) return "ahora";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} d`;
}
