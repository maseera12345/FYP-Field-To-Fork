import { cn } from "../../utils/cn";

/** tabs = [{ value, label, count? }] */
export default function FilterTabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition",
            value === t.value ? "bg-brand-600 text-white" : "text-ink-soft hover:bg-brand-50"
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="ms-1.5 text-xs opacity-75">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
