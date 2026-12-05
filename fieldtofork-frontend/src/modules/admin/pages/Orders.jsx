import { useMemo, useState } from "react";
import { ClipboardList, MapPin, Search } from "lucide-react";
import Card from "../../../components/ui/Card";
import { Input, Select } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import DataTable from "../components/DataTable";
import Drawer from "../components/Drawer";
import SegmentedTabs from "../components/SegmentedTabs";
import AnimatedNumber from "../components/AnimatedNumber";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { DAY, fmtStamp, timeAgo } from "../utils/time";
import { listOrders } from "../services/admin.service";

const ranges = [{ value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }, { value: "90", label: "Last 90 days" }];
const tabDefs = [["all", "All"], ["pending", "Pending"], ["confirmed", "Accepted"], ["shipped", "Dispatched"], ["delivered", "Completed"], ["closed", "Cancelled / Rejected"]];
const match = (o, t) => (t === "all" ? true : t === "closed" ? ["cancelled", "rejected"].includes(o.status) : o.status === t);

// Orders are monitored here (read-only): farmers and buyers handle the actual changes.
export default function Orders() {
  const { data, loading, error } = useAsync(listOrders, []);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [range, setRange] = useState("");
  const [openId, setOpenId] = useState(null);

  const all = data || [];
  const base = useMemo(() => all.filter((o) => (!range || Date.now() - new Date(o.createdAt).getTime() <= Number(range) * DAY) && (!q || `${o.orderNumber} ${o.buyer.name} ${o.farmer.name}`.toLowerCase().includes(q.toLowerCase()))), [all, range, q]);
  const rows = base.filter((o) => match(o, tab));
  const tabs = tabDefs.map(([value, label]) => ({ value, label, count: base.filter((o) => match(o, value)).length }));
  const value = rows.filter((o) => !["cancelled", "rejected"].includes(o.status)).reduce((s, o) => s + o.totalAmount, 0);
  const o = all.find((x) => x.id === openId);

  const columns = [
    { key: "orderNumber", label: "Order", sortValue: (x) => x.orderNumber, render: (x) => <span className="font-semibold text-ink">{x.orderNumber}</span> },
    { key: "buyer", label: "Buyer", sortValue: (x) => x.buyer.name, render: (x) => <span className="text-ink-soft">{x.buyer.name}</span> },
    { key: "farmer", label: "Farmer", sortValue: (x) => x.farmer.name, render: (x) => <span className="text-ink-soft">{x.farmer.name}</span> },
    { key: "totalAmount", label: "Amount", sortValue: (x) => x.totalAmount, render: (x) => <span className="font-medium">{fmtRs(x.totalAmount)}</span> },
    { key: "createdAt", label: "Placed", sortValue: (x) => new Date(x.createdAt).getTime(), render: (x) => <span className="text-ink-soft">{timeAgo(x.createdAt)}</span> },
    { key: "status", label: "Status", sortValue: (x) => x.status, render: (x) => <StatusBadge status={x.status} /> },
  ];

  return (
    <>
      <PageHeader title="Orders" description="Every order on the platform. You can watch progress here; farmers and buyers manage the changes." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs label="Order status" tabs={tabs} value={tab} onChange={setTab} />
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <div className="min-w-[14rem] flex-1"><Input placeholder="Search order, buyer or farmer" aria-label="Search orders" value={q} onChange={(e) => setQ(e.target.value)} icon={Search} /></div>
          <div className="w-44"><Select aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value)} options={ranges} placeholder="All time" /></div>
        </div>
      </div>

      <Card padding="p-4" className="mb-4 flex flex-wrap items-baseline gap-x-8 gap-y-1">
        <p className="text-sm text-ink-soft"><span className="font-display text-2xl font-semibold text-brand-900"><AnimatedNumber value={rows.length} duration={0.6} /></span> orders shown</p>
        <p className="text-sm text-ink-soft">worth <span className="font-display text-2xl font-semibold text-brand-900"><AnimatedNumber value={value} duration={0.6} format={(n) => fmtRs(n)} /></span> <span className="text-xs text-ink-muted">(cancelled and rejected excluded)</span></p>
      </Card>

      {loading && !data ? <Skeleton className="h-96" /> : (
        <DataTable columns={columns} rows={rows} onRowClick={(r) => setOpenId(r.id)} empty={<EmptyState icon={ClipboardList} title="No orders found" description="Try another status, date range or search." />} />
      )}

      <Drawer open={!!o} onClose={() => setOpenId(null)} title={o?.orderNumber} subtitle={o ? `Placed ${fmtStamp(o.createdAt)}` : ""}>
        {o && (
          <div className="space-y-6">
            <div className="flex items-center justify-between"><StatusBadge status={o.status} /><span className="font-display text-2xl font-semibold text-brand-900">{fmtRs(o.totalAmount)}</span></div>
            <ul className="divide-y divide-line rounded-2xl border border-line text-sm">
              {o.items.map((it) => <li key={it.name} className="flex justify-between gap-3 p-3"><span>{it.quantity} {it.unit} {it.name}</span><span className="text-ink-soft">{fmtRs(it.unitPrice)} each</span></li>)}
            </ul>
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-2xl bg-surface-page p-3"><p className="text-xs text-ink-muted">Farmer</p><p className="font-semibold text-ink">{o.farmer.name}</p><p className="flex items-center gap-1 text-ink-soft"><MapPin className="h-3.5 w-3.5" />{o.farmer.city}</p></div>
              <div className="rounded-2xl bg-surface-page p-3"><p className="text-xs text-ink-muted">Buyer</p><p className="font-semibold text-ink">{o.buyer.name}</p><p className="flex items-center gap-1 text-ink-soft"><MapPin className="h-3.5 w-3.5" />{o.buyer.city}</p></div>
            </div>
            <p className="text-sm text-ink-soft">Payment: cash on delivery ({o.paymentStatus === "paid" ? "paid" : o.paymentStatus === "cancelled" ? "cancelled" : "pending"})</p>
            <div>
              <h3 className="mb-3 text-sm font-bold text-brand-900">Progress</h3>
              <ol className="space-y-4 border-s-2 border-line ps-5">
                {o.timeline.map((t, i) => <li key={i} className="relative"><span className="absolute -start-[27px] top-1 h-3 w-3 rounded-full bg-brand-600" /><StatusBadge status={t.status} /><p className="mt-1 text-xs text-ink-muted">{fmtStamp(t.at)}</p></li>)}
              </ol>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
