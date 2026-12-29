"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Dumbbell } from "lucide-react";
import { useEffect, useState } from "react";

export function FitnessLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 950);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505]"
        >
          <motion.div
            animate={{ scale: [0.92, 1.08, 0.92], rotate: [0, 8, -8, 0] }}
            transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
            className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#39ff14]/50 bg-[#39ff14]/10 shadow-[0_0_45px_rgba(57,255,20,0.35)]"
          >
            <Dumbbell className="h-10 w-10 text-[#39ff14]" />
          </motion.div>
          <div className="mt-6 text-xs font-bold tracking-[0.35em] text-zinc-300 uppercase">
            PULSE<span className="text-[#39ff14]">FORGE</span>
          </div>
          <div className="mt-3 h-1 w-44 overflow-hidden rounded-full bg-zinc-800">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ repeat: Infinity, duration: 0.85, ease: "easeInOut" }}
              className="h-full w-1/2 rounded-full bg-[#39ff14]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
