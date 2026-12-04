import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import Card from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import EmptyState from "../../../components/dashboard/EmptyState";
import FilterTabs from "../../../components/dashboard/FilterTabs";
import { useAsync } from "../../../hooks/useAsync";
import { fmtDate, fmtRs } from "../../../utils/format";
import { listOrders } from "../services/farmer.service";

const tabDefs = [
  ["all", "All"], ["pending", "Pending"], ["confirmed", "Accepted"], ["shipped", "Dispatched"], ["delivered", "Completed"], ["closed", "Cancelled / Rejected"],
];

export default function Orders() {
  const { data, loading, error } = useAsync(listOrders, []);
  const [tab, setTab] = useState("all");

  const match = (o, t) => (t === "all" ? true : t === "closed" ? ["cancelled", "rejected"].includes(o.status) : o.status === t);
  const tabs = tabDefs.map(([value, label]) => ({ value, label, count: (data || []).filter((o) => match(o, value)).length }));
  const rows = useMemo(() => (data || []).filter((o) => match(o, tab)), [data, tab]);

  return (
    <>
      <PageHeader title="Orders" description="Orders placed by buyers on your crops." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
      <div className="mb-4"><FilterTabs tabs={tabs} value={tab} onChange={setTab} /></div>

      {loading ? <Skeleton className="h-64" /> : rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders here" description="New orders will appear as soon as buyers place them." />
      ) : (
        <div className="grid gap-3">
          {rows.map((o) => (
            <Link key={o.id} to={`/farmer/orders/${o.id}`}>
              <Card hover padding="p-4 sm:p-5" className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{o.orderNumber} <span className="font-normal text-ink-soft">· {o.buyer.name}, {o.buyer.city}</span></p>
                  <p className="mt-0.5 truncate text-sm text-ink-soft">{o.items.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(", ")}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{fmtDate(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-4"><span className="font-heading font-bold text-brand-900">{fmtRs(o.totalAmount)}</span><StatusBadge status={o.status} /></div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
