import { useId, useState } from "react";

// SVG chart for the next 24 hours: temperature line + rain-chance bars.
// data = [{ time: Date, temp: number, rain: number(0-100) }]
export function HourlyChart({ data }) {
  const gid = useId().replace(/:/g, "");
  const [hover, setHover] = useState(null);

  const W = 800, H = 300;
  const P = { l: 44, r: 16, t: 16, b: 34 };
  const barZone = 56; // height reserved for rain bars at the bottom
  const plotB = H - P.b - barZone - 8;
  const temps = data.map((d) => d.temp);
  const lo = Math.floor(Math.min(...temps) - 2);
  const hi = Math.ceil(Math.max(...temps) + 2);
  const x = (i) => P.l + (i / (data.length - 1)) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (plotB - P.t);

  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.temp).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1).toFixed(1)} ${plotB} L${x(0).toFixed(1)} ${plotB} Z`;
  const ticks = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3);
  const bw = Math.max(6, ((W - P.l - P.r) / data.length) * 0.55);
  const hourLabel = (d) => d.time.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }).replace(" ", "").toLowerCase();

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((rel - P.l) / (W - P.l - P.r)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const hp = hover !== null ? data[hover] : null;

  return (
    <div className="relative w-full touch-pan-y select-none" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Next 24 hours: temperature and chance of rain">
        <defs>
          <linearGradient id={`t${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2A93B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#F2A93B" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#E4DFD2" strokeDasharray="3 5" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#7A8782">{Math.round(t)}°</text>
          </g>
        ))}
        <path d={area} fill={`url(#t${gid})`} />
        <path d={line} fill="none" stroke="#D98E1F" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />

        {data.map((d, i) => {
          const h = (d.rain / 100) * barZone;
          return <rect key={i} x={x(i) - bw / 2} y={H - P.b - h} width={bw} height={Math.max(h, 1.5)} rx="3" fill="#2F7FD1" opacity={hover === i ? 1 : 0.55} />;
        })}
        <text x={P.l - 8} y={H - P.b - barZone + 10} textAnchor="end" fontSize="10" fill="#7A8782">Rain</text>

        {data.map((d, i) => (i % 3 === 0 ? <text key={i} x={x(i)} y={H - 10} textAnchor="middle" fontSize="12" fill="#7A8782">{hourLabel(d)}</text> : null))}

        {hp && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="#0E5A52" strokeOpacity="0.3" />
            <circle cx={x(hover)} cy={y(hp.temp)} r="6" fill="#fff" stroke="#D98E1F" strokeWidth="3" />
          </g>
        )}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-xl bg-brand-900 px-3 py-2 text-white shadow-lift"
          style={{ left: `${Math.min(86, Math.max(14, (x(hover) / W) * 100))}%` }}
        >
          <p className="text-xs text-[#CFE3DF]">{hp.time.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
          <p className="tabular text-sm font-bold">{Math.round(hp.temp)}°C · {hp.rain}% rain</p>
        </div>
      )}
    </div>
  );
}
