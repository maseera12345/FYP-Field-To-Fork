import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "../../../utils/cn";

/** tabs = [{ value, label, count? }]. The active pill slides between tabs. */
export default function SegmentedTabs({ tabs, value, onChange, label, dark = false }) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className={cn("inline-flex max-w-full gap-1 overflow-x-auto rounded-xl p-1", dark ? "bg-white/10" : "border border-line bg-white")}>
      {tabs.map((t) => {
        const active = value === t.value;
        return (
          <button key={t.value} type="button" role="tab" aria-selected={active} onClick={() => onChange(t.value)}
            className={cn("relative whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-500",
              active ? (dark ? "text-brand-900" : "text-white") : dark ? "text-white/70 hover:text-white" : "text-ink-soft hover:text-brand-700")}>
            {active && <motion.span layoutId={id} className={cn("absolute inset-0 rounded-lg", dark ? "bg-white" : "bg-brand-600")} transition={{ type: "spring", stiffness: 520, damping: 40 }} />}
            <span className="relative">{t.label}{t.count !== undefined && <span className={cn("ms-1.5 text-xs", active ? "opacity-80" : "opacity-60")}>{t.count}</span>}</span>
          </button>
        );
      })}
    </div>
  );
}
