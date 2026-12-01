"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

export function fireVeladitaConfetti() {
  if (typeof window === "undefined") return;
  try {
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.65 },
      colors: ["#F59E0B", "#E11D48", "#10B981", "#FDE68A", "#FFFFFF"],
    });
  } catch {
    // ignore in headless/unsupported canvas environments
  }
}

export function ConfettiOnMount({ active = true }: { active?: boolean }) {
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      fireVeladitaConfetti();
    }, 350);
    return () => clearTimeout(timer);
  }, [active]);

  return null;
}
