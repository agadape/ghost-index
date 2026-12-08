"use client";

import { motion } from "motion/react";
import { EASE } from "@/components/app/motion";

// Each page rises in when you move between them, so navigation feels like one continuous room.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
      {children}
    </motion.div>
  );
}
