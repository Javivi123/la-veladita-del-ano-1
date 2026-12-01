"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  Coins,
  Flame,
  LogIn,
  LogOut,
  Scale,
  ShieldAlert,
  Swords,
  Trophy,
  User,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";
import { cn, formatVCoins } from "@/lib/utils";
import { RoleBadge } from "@/components/ui/RoleBadge";

interface NavbarUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
  isVip: boolean;
  balance: number;
}

export function Navbar({
  user,
  eventName = "LA VELADITA I",
}: {
  user: NavbarUser | null;
  eventName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
      router.push("/");
      router.refresh();
    });
  };

  const roleActionLink =
    user?.role === "FIGHTER"
      ? {
          href: "/panel-peleador",
          label: "Mi Rincón",
          icon: Swords,
          accent: "text-rose-400 border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20",
        }
      : user?.role === "JUDGE"
      ? {
          href: "/panel-juez",
          label: "Cabina Juez",
          icon: Scale,
          accent: "text-sky-400 border-sky-500/35 bg-sky-500/10 hover:bg-sky-500/20",
        }
      : user?.role === "ADMIN"
      ? {
          href: "/admin",
          label: "Centro Control",
          icon: ShieldAlert,
          accent: "text-amber-300 border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25",
        }
      : null;

  const navLinks = [
    { href: "/", label: "Cartelera", icon: Swords },
    { href: "/apuestas", label: "Casa de Apuestas", icon: Flame },
    { href: "/ranking", label: "Ranking", icon: Trophy },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070709]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Brand Logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-gradient-to-br from-amber-500/25 via-rose-600/20 to-zinc-900 shadow-[0_0_20px_rgba(245,158,11,0.22)] transition-transform group-hover:scale-105">
              <Swords className="h-4.5 w-4.5 text-amber-400" />
            </div>
            <div className="leading-none">
              <span className="font-display block text-xl tracking-wider text-white sm:text-2xl">
                {eventName.toUpperCase()}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-400/90">
                CASA DE GUILLE · EDICIÓN OFICIAL
              </span>
            </div>
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/combates")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all",
                    active
                      ? "bg-white/10 text-amber-400 shadow-inner"
                      : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}

            {roleActionLink && (
              <Link
                href={roleActionLink.href}
                className={cn(
                  "ml-1 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all",
                  roleActionLink.accent
                )}
              >
                <roleActionLink.icon className="h-3.5 w-3.5" />
                {roleActionLink.label}
              </Link>
            )}
          </nav>

          {/* Right User / Wallet Section */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <Link
                  href="/perfil"
                  className="flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20 sm:text-sm"
                  title="Ver Mi Cartera e Historial"
                >
                  <Coins className="h-4 w-4 text-amber-400" />
                  <span className="font-mono tabular-nums">
                    {formatVCoins(user.balance)}
                  </span>
                  <span className="hidden text-[10px] uppercase text-emerald-400/90 sm:inline">
                    V-Coins
                  </span>
                </Link>

                <Link
                  href="/perfil"
                  className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08] lg:flex"
                >
                  <User className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="max-w-[110px] truncate">{user.displayName}</span>
                  <RoleBadge role={user.role} isVip={user.isVip} />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isPending}
                  title="Cerrar sesión"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.1] sm:text-sm"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.35)] transition hover:brightness-110 sm:px-3.5 sm:text-sm"
                >
                  +1.000 VC Gratis
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Optimizado para WhatsApp / Uso con una mano) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#070709]/95 px-2 py-1.5 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold transition",
              pathname === "/" || pathname.startsWith("/combates")
                ? "text-amber-400 bg-amber-500/10"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Swords className="mb-0.5 h-4 w-4" />
            Cartelera
          </Link>

          <Link
            href="/apuestas"
            className={cn(
              "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold transition",
              pathname.startsWith("/apuestas")
                ? "text-emerald-400 bg-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Flame className="mb-0.5 h-4 w-4" />
            Apuestas
          </Link>

          <Link
            href="/ranking"
            className={cn(
              "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold transition",
              pathname.startsWith("/ranking")
                ? "text-amber-400 bg-amber-500/10"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Trophy className="mb-0.5 h-4 w-4" />
            Ranking
          </Link>

          {roleActionLink ? (
            <Link
              href={roleActionLink.href}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-bold transition",
                pathname.startsWith(roleActionLink.href)
                  ? "text-rose-400 bg-rose-500/15"
                  : "text-amber-300 hover:text-white"
              )}
            >
              <roleActionLink.icon className="mb-0.5 h-4 w-4" />
              {roleActionLink.label}
            </Link>
          ) : (
            <Link
              href={user ? "/perfil" : "/registro"}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold transition",
                pathname.startsWith("/perfil") || pathname.startsWith("/registro")
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Wallet className="mb-0.5 h-4 w-4" />
              {user ? "Mi Cartera" : "1.000 VC"}
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
