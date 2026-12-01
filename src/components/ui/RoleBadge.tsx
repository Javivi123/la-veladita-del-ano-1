import { Crown, Scale, ShieldAlert, Sparkles, Swords } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoleBadgeProps {
  role?: string | null;
  isVip?: boolean;
  size?: "xs" | "sm";
  className?: string;
}

export function RoleBadge({
  role,
  isVip = false,
  size = "xs",
  className,
}: RoleBadgeProps) {
  const textSize = size === "xs" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5";

  return (
    <span className={cn("inline-flex items-center gap-1 flex-wrap", className)}>
      {role === "ADMIN" && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/40",
            textSize
          )}
        >
          <ShieldAlert className="w-2.5 h-2.5" />
          ADMIN
        </span>
      )}
      {role === "JUDGE" && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-400/40",
            textSize
          )}
        >
          <Scale className="w-2.5 h-2.5" />
          JUEZ
        </span>
      )}
      {role === "FIGHTER" && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40",
            textSize
          )}
        >
          <Swords className="w-2.5 h-2.5" />
          PELEADOR
        </span>
      )}
      {isVip && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500/25 to-yellow-500/20 text-amber-200 border border-amber-300/45",
            textSize
          )}
        >
          {role === "ADMIN" ? (
            <Sparkles className="w-2.5 h-2.5 text-amber-300" />
          ) : (
            <Crown className="w-2.5 h-2.5 text-amber-300" />
          )}
          VIP
        </span>
      )}
    </span>
  );
}
