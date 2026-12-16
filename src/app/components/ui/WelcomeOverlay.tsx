"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const HOLD_DURATION_MS = 1600;
const FADE_DURATION_MS = 700;

export function WelcomeOverlay() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setPhase("done"));
      return () => cancelAnimationFrame(id);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const fadeTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setPhase("fading");
    }, HOLD_DURATION_MS);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, HOLD_DURATION_MS + FADE_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#1e1b18]/65 px-6 backdrop-blur-md transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity] ${
        phase === "fading"
          ? "pointer-events-none scale-[1.02] opacity-0"
          : "scale-100 opacity-100"
      }`}
    >
      <div className="animate-welcome-focus flex flex-col items-center text-center">
        <p className="font-script text-4xl leading-none text-[#faf7f4] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] sm:text-5xl">
          Welcome to
        </p>
        <Image
          src="/banner.png"
          alt="Cured by Pat"
          width={2089}
          height={623}
          quality={100}
          priority
          decoding="sync"
          className="mt-3 h-16 w-auto object-contain drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] sm:h-20"
        />
      </div>
    </div>
  );
}
