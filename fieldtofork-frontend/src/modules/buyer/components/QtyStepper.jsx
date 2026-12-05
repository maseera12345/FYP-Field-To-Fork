import { Minus, Plus } from "lucide-react";

export default function QtyStepper({ value, max, onChange, label = "Quantity" }) {
  const set = (n) => onChange(Math.min(max, Math.max(1, n)));
  return (
    <div className="inline-flex items-center rounded-xl border border-line-strong bg-white">
      <button type="button" onClick={() => set(value - 1)} disabled={value <= 1} className="p-2.5 text-ink-soft disabled:opacity-40" aria-label={`Decrease ${label}`}><Minus className="h-4 w-4" /></button>
      <input
        type="number" min="1" max={max} value={value} aria-label={label}
        onChange={(e) => set(Number(e.target.value) || 1)}
        className="w-16 border-x border-line bg-transparent py-2 text-center text-sm font-semibold outline-none"
      />
      <button type="button" onClick={() => set(value + 1)} disabled={value >= max} className="p-2.5 text-ink-soft disabled:opacity-40" aria-label={`Increase ${label}`}><Plus className="h-4 w-4" /></button>
    </div>
  );
}
