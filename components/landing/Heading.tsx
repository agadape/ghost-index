"use client";

import { motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const ACCENT = "font-serif font-normal italic tracking-normal text-[1.08em]";

// A part is plain text, or [text, colour class] for an italic serif accent.
type Part = string | [string, string];

// Headings rise word by word out of a mask, the way a title card comes up in a film.
export function Heading({ parts, className = "", as = "h2" }: { parts: Part[]; className?: string; as?: "h1" | "h2" | "p" }) {
  const Tag = as === "h1" ? motion.h1 : as === "h2" ? motion.h2 : motion.p;
  let n = 0;
  return (
    <Tag
      className={`font-display font-medium tracking-[-0.04em] text-cream ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ staggerChildren: 0.055 }}
    >
      {parts.map((part, i) => {
        const [text, tone] = typeof part === "string" ? [part, ""] : part;
        return text
          .split(/(\s+)/)
          .filter(Boolean)
          .map((w, j) =>
            /^\s+$/.test(w) ? (
              " "
            ) : (
              <span key={`${i}-${j}-${n++}`} className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                <motion.span
                  className={`inline-block ${tone ? `${ACCENT} ${tone}` : ""}`}
                  variants={{ hidden: { y: "105%", rotate: 4 }, show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE } } }}
                >
                  {w}
                </motion.span>
              </span>
            ),
          );
      })}
    </Tag>
  );
}
