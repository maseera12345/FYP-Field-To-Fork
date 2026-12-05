import { motion, useReducedMotion } from "framer-motion";

export default function Donut({ items, size = 168, thickness = 20, centerValue, centerLabel }) {
  const reduce = useReducedMotion();
  const total = items.reduce((s, i) => s + i.value, 0);
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={items.map((i) => `${i.label}: ${i.value}`).join(", ")}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F2EFE7" strokeWidth={thickness} />
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {total > 0 && items.map((it, i) => {
              const len = (it.value / total) * C;
              const gap = items.length > 1 && len > 3 ? 3 : 0;
              const seg = (
                <motion.circle key={it.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={it.color} strokeWidth={thickness}
                  strokeDashoffset={-offset} initial={{ strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${Math.max(0, len - gap)} ${C}` }}
                  transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.15 * i, ease: [0.16, 1, 0.3, 1] }} />
              );
              offset += len;
              return seg;
            })}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-3xl font-semibold text-brand-900">{centerValue ?? total}</span>
          {centerLabel && <span className="text-xs text-ink-muted">{centerLabel}</span>}
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full" style={{ background: it.color }} />
            <span className="text-ink-soft">{it.label}</span>
            <span className="ms-auto ps-4 font-semibold text-ink">{it.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
