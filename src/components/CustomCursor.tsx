"use client";

import { useEffect, useState } from "react";

export function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;

    const onMove = (e: MouseEvent) => {
      setEnabled(true);
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest("a, button, input, select, textarea"));
      setHovering(isInteractive);
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 z-[90] hidden md:block transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x - 16}px, ${pos.y - 16}px, 0) scale(${hovering ? 1.55 : 1})`,
      }}
    >
      <div
        className={`h-8 w-8 rounded-full border transition-colors duration-150 ${
          hovering
            ? "border-[#39ff14] bg-[#39ff14]/15 shadow-[0_0_16px_rgba(57,255,20,0.45)]"
            : "border-[#39ff14]/60 bg-transparent"
        }`}
      />
    </div>
  );
}
