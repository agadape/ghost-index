// The small ghost used as a logo mark and as a glyph in charts.
export const GHOST_PATH = "M30 2C14 2 4 14 4 30v36q4.3-8 8.7 0t8.6 0t8.7 0t8.7 0t8.6 0t8.7 0V30C56 14 46 2 30 2Z";

export function GhostMark({ className = "h-4 w-4", eyes = true }: { className?: string; eyes?: boolean }) {
  return (
    <svg viewBox="0 0 60 70" className={className} aria-hidden>
      <path d={GHOST_PATH} fill="currentColor" />
      {eyes && (
        <>
          <ellipse cx="22" cy="30" rx="4" ry="6" fill="#0e0b1a" />
          <ellipse cx="38" cy="30" rx="4" ry="6" fill="#0e0b1a" />
        </>
      )}
    </svg>
  );
}
