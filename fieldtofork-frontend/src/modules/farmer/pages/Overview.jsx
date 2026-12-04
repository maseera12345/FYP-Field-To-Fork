import { Link } from "react-router-dom";
import { AlertTriangle, ClipboardList, PlusCircle, ScanLine, Sprout, Wallet, LineChart } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatCard from "../../../components/dashboard/StatCard";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import { useAuth } from "../../../context/AuthContext";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs, fmtDate } from "../../../utils/format";
import { getOverview } from "../services/farmer.service";

const quick = [
  { to: "/farmer/crops/new", label: "Add crop", icon: PlusCircle },
  { to: "/farmer/disease-detection", label: "Scan a crop", icon: ScanLine },
  { to: "/farmer/mandi-prices", label: "Mandi prices", icon: LineChart },
];

export default function Overview() {
  const { user } = useAuth();
  const { data, loading, error } = useAsync(getOverview, []);

  return (
    <>
      <PageHeader title={`Welcome, ${user?.name?.split(" ")[0] || "Farmer"}`} description="Here is what is happening on your farm today." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active listings" value={data.activeListings} icon={Sprout} />
            <StatCard label="Pending orders" value={data.pendingOrders} icon={ClipboardList} tone="harvest" hint="Waiting for your reply" />
            <StatCard label="Revenue (completed)" value={fmtRs(data.revenue)} icon={Wallet} tone="leaf" />
            <StatCard label="Stock alerts" value={data.lowStock.length} icon={AlertTriangle} tone="danger" hint="Low or out of stock" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-brand-900">Recent orders</h2>
                <Link to="/farmer/orders" className="text-sm font-semibold text-brand-600">View all</Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <p className="py-6 text-center text-sm text-ink-soft">No orders yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.recentOrders.map((o) => (
                    <li key={o.id}>
                      <Link to={`/farmer/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-surface-page">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{o.orderNumber} · {o.buyer.name}</p>
                          <p className="text-xs text-ink-muted">{fmtDate(o.createdAt)} · {fmtRs(o.totalAmount)}</p>
                        </div>
                        <StatusBadge status={o.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <div className="space-y-6">
              <Card>
                <h2 className="mb-3 text-lg font-bold text-brand-900">Quick actions</h2>
                <div className="grid gap-2">
                  {quick.map((q) => <Button key={q.to} to={q.to} variant="outline" size="sm" leftIcon={q.icon} className="justify-start">{q.label}</Button>)}
                </div>
              </Card>
              <Card>
                <h2 className="mb-3 text-lg font-bold text-brand-900">Stock alerts</h2>
                {data.lowStock.length === 0 ? (
                  <p className="text-sm text-ink-soft">All crops are well stocked.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {data.lowStock.map((c) => (
                      <li key={c.id} className="flex justify-between gap-2"><span className="truncate">{c.name}</span><span className="font-semibold text-danger">{c.quantityAvailable} {c.unit}</span></li>
                    ))}
                  </ul>
                )}
                <Link to="/farmer/inventory" className="mt-3 inline-block text-sm font-semibold text-brand-600">Manage inventory</Link>
              </Card>
            </div>
          </div>
        </>
      )}
    </>
  );
}
