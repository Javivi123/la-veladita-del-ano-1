"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface FighterPortraitProps {
  src?: string | null;
  alt: string;
  corner?: "RED" | "BLUE";
  className?: string;
}

export function FighterPortrait({
  src,
  alt,
  corner = "RED",
  className,
}: FighterPortraitProps) {
  const fallback =
    corner === "BLUE" ? "/fighters/default-blue.svg" : "/fighters/default-red.svg";

  const [imgSrc, setImgSrc] = useState<string>(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      className={cn("select-none object-contain", className)}
    />
  );
}
