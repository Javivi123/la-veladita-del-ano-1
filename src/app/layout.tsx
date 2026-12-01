import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getCurrentUser } from "@/lib/auth";
import { getOrCreateEventConfig } from "@/lib/queries";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LA VELADITA DEL AÑO 1 · Cartelera Oficial y V-Coins",
  description:
    "Web oficial de La Veladita del Año 1 (12 Dic 2026 · Casa de Guille). Cartelera de boxeo amateur, cuotas Parimutuel en vivo con V-Coins gratuitas, jueces y ranking.",
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  let eventName = "La Veladita del Año 1";
  let location = "Casa de Guille";

  try {
    const [u, config] = await Promise.all([
      getCurrentUser(),
      getOrCreateEventConfig(),
    ]);
    user = u;
    if (config) {
      eventName = config.eventName;
      location = config.location;
    }
  } catch {
    // Permite render seguro incluso antes de inicializar la BD por primera vez
  }

  return (
    <html
      lang="es"
      className={`${bebasNeue.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="antialiased selection:bg-amber-500/30 selection:text-amber-200">
        <Navbar
          user={
            user
              ? {
                  id: user.id,
                  username: user.username,
                  displayName: user.displayName,
                  role: user.role,
                  isVip: user.isVip,
                  balance: user.balance,
                }
              : null
          }
          eventName={eventName}
        />
        <main className="min-h-[calc(100dvh-4rem)]">{children}</main>
        <Footer eventName={eventName} location={location} />
      </body>
    </html>
  );
}
