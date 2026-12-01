"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  LogOut,
  Scale,
  Settings,
  Swords,
  Trophy,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";
import { cn, formatVCoins } from "@/lib/utils";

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
      ? { href: "/panel-peleador", label: "Mi Rincón", icon: Swords }
      : user?.role === "JUDGE"
      ? { href: "/panel-juez", label: "Jueces", icon: Scale }
      : user?.role === "ADMIN"
      ? { href: "/admin", label: "Admin", icon: Settings }
      : null;

  const navLinks = [
    { href: "/", label: "Cartelera", icon: Swords },
    { href: "/apuestas", label: "Apuestas", icon: Flame },
    { href: "/ranking", label: "Clasificación", icon: Trophy },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#060608]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="font-display text-2xl tracking-wider text-white transition group-hover:text-amber-300 sm:text-[1.7rem]">
              LA VELADITA
            </span>
            <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 font-display text-xs tracking-widest text-amber-300">
              I
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/combates")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                    active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-white/10 bg-white/[0.07]"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}

            {roleActionLink && (
              <Link
                href={roleActionLink.href}
                className={cn(
                  "ml-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition",
                  pathname.startsWith(roleActionLink.href)
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-white/[0.04] text-amber-300 hover:bg-white/[0.08]"
                )}
              >
                {roleActionLink.label}
              </Link>
            )}
          </nav>

          {/* Wallet / Auth */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link
                  href="/perfil"
                  className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <span className="hidden max-w-[90px] truncate text-zinc-200 sm:inline">
                    {user.displayName}
                  </span>
                  <span className="hidden text-white/20 sm:inline">·</span>
                  <span className="font-mono tabular-nums">
                    {formatVCoins(user.balance)} PTS
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isPending}
                  title="Cerrar sesión"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-300 transition hover:text-white sm:text-sm"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 sm:text-sm"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#060608]/95 px-2 py-1.5 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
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
                  "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-medium transition",
                  active ? "text-amber-400" : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          {roleActionLink ? (
            <Link
              href={roleActionLink.href}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-semibold transition",
                pathname.startsWith(roleActionLink.href)
                  ? "text-amber-400"
                  : "text-zinc-400"
              )}
            >
              <roleActionLink.icon className="mb-0.5 h-4 w-4" />
              {roleActionLink.label}
            </Link>
          ) : (
            <Link
              href={user ? "/perfil" : "/login"}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg py-1.5 text-[11px] font-medium transition",
                pathname.startsWith("/perfil") || pathname.startsWith("/login")
                  ? "text-amber-400"
                  : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              <Wallet className="mb-0.5 h-4 w-4" />
              {user ? "Cartera" : "Cuenta"}
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
