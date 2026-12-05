import { useId, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useMeasure } from "./useMeasure";

const PAD = { l: 42, r: 10, t: 12, b: 26 };

function curve(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.17;
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t},${p2[1] - (p3[1] - p1[1]) * t} ${p2[0]},${p2[1]}`;
  }
  return d;
}
const niceMax = (v) => {
  if (v <= 0) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((x) => x >= v);
};

/**
 * series = [{ name, color, values, area? }]; labels = x labels (same length as values).
 * dark = true when drawn on the dark teal panel.
 */
export default function LineChart({ labels, series, height = 230, dark = false, formatValue = (n) => Math.round(n).toLocaleString("en-PK"), ariaLabel }) {
  const [ref, width] = useMeasure();
  const reduce = useReducedMotion();
  const gid = useId().replace(/:/g, "");
  const [hover, setHover] = useState(null);
  const n = labels.length;
  const w = width - PAD.l - PAD.r;
  const h = height - PAD.t - PAD.b;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values), 0));
  const x = (i) => PAD.l + (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v) => PAD.t + h - (v / max) * h;
  const grid = [0, 0.25, 0.5, 0.75, 1];
  const ink = dark ? "rgba(255,255,255,0.62)" : "#7A8782";
  const gridColor = dark ? "rgba(255,255,255,0.12)" : "#E4DFD2";

  const paths = useMemo(
    () => series.map((s) => {
      const pts = s.values.map((v, i) => [x(i), y(v)]);
      const line = curve(pts);
      return { line, area: `${line} L${x(n - 1)},${PAD.t + h} L${x(0)},${PAD.t + h} Z` };
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, width, height, max]
  );

  function onMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left - PAD.l) / w) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  }

  const tickEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 78))));
  const tipLeft = hover === null ? 0 : Math.min(Math.max(x(hover) - 70, 4), width - 150);

  return (
    <div ref={ref} className="relative" style={{ height }}>
      <svg width={width} height={height} role="img" aria-label={ariaLabel} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-none">
        <defs>
          {series.map((s, i) => (
            <linearGradient key={i} id={`${gid}${i}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={dark ? 0.35 : 0.22} />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {grid.map((g) => (
          <g key={g}>
            <line x1={PAD.l} x2={width - PAD.r} y1={y(max * g)} y2={y(max * g)} stroke={gridColor} strokeDasharray={g === 0 ? "0" : "3 4"} />
            <text x={PAD.l - 8} y={y(max * g) + 4} textAnchor="end" fontSize="11" fill={ink}>{formatValue(max * g)}</text>
          </g>
        ))}
        {labels.map((l, i) => (i % tickEvery === 0 || i === n - 1 ? <text key={i} x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill={ink}>{l}</text> : null))}

        {series.map((s, i) => (
          <g key={`${s.name}-${n}-${max}`}>
            {s.area && <motion.path d={paths[i].area} fill={`url(#${gid}${i})`} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.5, duration: 0.6 }} />}
            <motion.path d={paths[i].line} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 1.2, ease: [0.16, 1, 0.3, 1], delay: i * 0.12 }} />
          </g>
        ))}

        {hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + h} stroke={ink} strokeOpacity="0.5" strokeDasharray="3 3" />
            {series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r="4.5" fill={s.color} stroke={dark ? "#072F2B" : "#fff"} strokeWidth="2" />)}
          </g>
        )}
      </svg>

      {hover !== null && (
        <div className="pointer-events-none absolute top-1 z-10 w-36 rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-lift" style={{ left: tipLeft }}>
          <p className="mb-1 font-semibold">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}</span>
              <span className="font-semibold">{(s.format || formatValue)(s.values[hover])}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
