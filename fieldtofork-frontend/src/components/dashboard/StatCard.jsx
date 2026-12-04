import Card from "../ui/Card";
import { cn } from "../../utils/cn";

const tones = {
  brand: "bg-brand-50 text-brand-700",
  leaf: "bg-leaf-50 text-leaf-600",
  harvest: "bg-harvest-50 text-harvest-600",
  danger: "bg-[#FBE9E9] text-danger",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "brand" }) {
  return (
    <Card padding="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink-soft">{label}</p>
          <p className="mt-2 font-heading text-2xl font-bold text-brand-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
        </div>
        {Icon && (
          <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", tones[tone])}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>
    </Card>
  );
}
