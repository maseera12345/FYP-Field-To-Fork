import { Link } from "react-router-dom";
import { ClipboardList, CheckCircle2, ShoppingCart, Store, Wallet, LineChart, MessageSquare } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatCard from "../../../components/dashboard/StatCard";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import CropCard from "../components/CropCard";
import { useAuth } from "../../../context/AuthContext";
import { useAsync } from "../../../hooks/useAsync";
import { fmtDate, fmtRs } from "../../../utils/format";
import { getBuyerOverview } from "../services/buyer.service";

const quick = [
  { to: "/buyer/marketplace", label: "Browse marketplace", icon: Store },
  { to: "/buyer/mandi-prices", label: "Check mandi prices", icon: LineChart },
  { to: "/buyer/chat", label: "Messages", icon: MessageSquare },
];

export default function Overview() {
  const { user } = useAuth();
  const { data, loading, error } = useAsync(getBuyerOverview, []);

  return (
    <>
      <PageHeader title={`Welcome, ${user?.name?.split(" ")[0] || "Buyer"}`} description="Track your orders and find fresh produce directly from farmers." actions={<Button to="/buyer/marketplace" size="sm" leftIcon={Store}>Browse crops</Button>} />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active orders" value={data.activeOrders} icon={ClipboardList} tone="harvest" hint="Pending, accepted or dispatched" />
            <StatCard label="Completed orders" value={data.completedOrders} icon={CheckCircle2} tone="leaf" />
            <StatCard label="Total spent" value={fmtRs(data.totalSpent)} icon={Wallet} />
            <StatCard label="Items in cart" value={data.cartItems} icon={ShoppingCart} hint="Ready to check out" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-brand-900">Recent orders</h2>
                <Link to="/buyer/orders" className="text-sm font-semibold text-brand-600">View all</Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <p className="py-6 text-center text-sm text-ink-soft">You have not placed any orders yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.recentOrders.map((o) => (
                    <li key={o.id}>
                      <Link to={`/buyer/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-surface-page">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{o.orderNumber} · {o.farmer.name}</p>
                          <p className="text-xs text-ink-muted">{fmtDate(o.createdAt)} · {fmtRs(o.totalAmount)}</p>
                        </div>
                        <StatusBadge status={o.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h2 className="mb-3 text-lg font-bold text-brand-900">Quick actions</h2>
              <div className="grid gap-2">
                {quick.map((q) => <Button key={q.to} to={q.to} variant="outline" size="sm" leftIcon={q.icon} className="justify-start">{q.label}</Button>)}
              </div>
            </Card>
          </div>

          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand-900">Fresh on the marketplace</h2>
              <Link to="/buyer/marketplace" className="text-sm font-semibold text-brand-600">See all</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.newArrivals.map((c) => <CropCard key={c.id} crop={c} hideAdd wished={false} onWish={() => {}} />)}
            </div>
          </div>
        </>
      )}
    </>
  );
}
