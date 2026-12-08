import { LABEL_CLASS, LABEL_TEXT } from "@/lib/format";

export function LabelChip({ label }: { label: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${LABEL_CLASS[label] ?? LABEL_CLASS.insufficient_data}`}>
      {LABEL_TEXT[label] ?? label}
    </span>
  );
}
