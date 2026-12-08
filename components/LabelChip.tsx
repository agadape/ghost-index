import { LABEL_CLASS, LABEL_COLOR, LABEL_TEXT } from "@/lib/format";

export function LabelChip({ label }: { label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${LABEL_CLASS[label] ?? LABEL_CLASS.insufficient_data}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: LABEL_COLOR[label] ?? LABEL_COLOR.insufficient_data, boxShadow: `0 0 6px ${LABEL_COLOR[label] ?? "transparent"}` }} />
      {LABEL_TEXT[label] ?? label}
    </span>
  );
}
