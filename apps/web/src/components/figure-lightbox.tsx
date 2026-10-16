"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type FigureLightboxProps = {
  children: React.ReactNode;
  className?: string;
};

export function FigureLightbox({ children, className }: FigureLightboxProps) {
  const [figure, setFigure] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!figure) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setFigure(null);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [figure]);

  function onClick(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    const src = target.currentSrc || target.src;
    if (!src) return;
    event.preventDefault();
    setFigure({ src, alt: target.alt });
  }

  return (
    <>
      <div className={cn("[&_img]:cursor-zoom-in", className)} onClick={onClick}>
        {children}
      </div>
      {figure ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={figure.alt || "Figure"}
          onClick={() => setFigure(null)}
        >
          <button
            type="button"
            onClick={() => setFigure(null)}
            className={cn(
              "absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full",
              "bg-black/70 text-white hover:bg-black hover:text-white",
            )}
            aria-label="Close figure"
          >
            <X className="size-4" aria-hidden />
          </button>
          {/* The reader opened this image on purpose; the full file is the point. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={figure.src}
            alt={figure.alt}
            className="max-h-[90vh] max-w-full object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </>
  );
}
