import { motion, useReducedMotion } from "framer-motion";

/** Horizontal bars that grow when the list appears. items = [{ label, value, color }] */
export default function BarList({ items, format = (n) => n.toLocaleString("en-PK"), emptyText = "No data for this period." }) {
  const reduce = useReducedMotion();
  const max = Math.max(...items.map((i) => i.value), 0);
  if (max === 0) return <p className="py-6 text-center text-sm text-ink-muted">{emptyText}</p>;
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={it.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-ink-soft">{it.label}</span>
            <span className="font-semibold text-ink">{format(it.value)}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-alt">
            <motion.div className="h-full rounded-full" style={{ background: it.color || "#0E5A52" }}
              initial={{ width: reduce ? `${(it.value / max) * 100}%` : 0 }} animate={{ width: `${(it.value / max) * 100}%` }}
              transition={{ duration: 0.8, delay: reduce ? 0 : i * 0.07, ease: [0.16, 1, 0.3, 1] }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
