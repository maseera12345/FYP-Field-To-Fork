import { useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, FileText } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import AnimatedNumber from "../components/AnimatedNumber";
import LineChart from "../components/LineChart";
import Donut from "../components/Donut";
import BarList from "../components/BarList";
import SegmentedTabs from "../components/SegmentedTabs";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { shortDay } from "../utils/time";
import { getAnalytics } from "../services/admin.service";

const ranges = [{ value: 7, label: "7 days" }, { value: 30, label: "30 days" }, { value: 90, label: "90 days" }];
const statusLabel = { pending: "Pending", confirmed: "Accepted", shipped: "Dispatched", delivered: "Completed", cancelled: "Cancelled", rejected: "Rejected" };
const statusColor = { pending: "#F2A93B", confirmed: "#2F7FD1", shipped: "#0E5A52", delivered: "#4FA23F", cancelled: "#9AA5A0", rejected: "#D64545" };
const listingLabel = { active: "Live", pending: "Awaiting review", hidden: "Hidden" };
const listingColor = { active: "#4FA23F", pending: "#F2A93B", hidden: "#9AA5A0" };

const Delta = ({ v }) => <Badge tone={v >= 0 ? "leaf" : "danger"}>{v >= 0 ? "+" : ""}{v}% vs previous period</Badge>;

// UC-4.4 View analytics: users by role, active listings, orders by status, disease detection requests.
export default function Analytics() {
  const [days, setDays] = useState(30);
  const { data: a, error } = useAsync(() => getAnalytics(days), [days]);

  return (
    <>
      <PageHeader title="Analytics" description="How the marketplace is growing and where activity is happening."
        actions={<><SegmentedTabs label="Time range" tabs={ranges} value={days} onChange={setDays} /><Button to="/admin/reports" size="sm" variant="outline" leftIcon={FileText}>Generate report</Button></>} />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      {!a ? <div className="space-y-6"><Skeleton className="h-28" /><Skeleton className="h-80" /></div> : a.isEmpty ? (
        <EmptyState icon={BarChart3} title="No activity in this period" description="Pick a longer time range, or come back once users start trading." />
      ) : (
        <div className="space-y-6">
          <Card padding="p-0">
            <dl className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {[
                { k: "New users", v: a.totals.newUsers, d: a.totals.newUsersDelta },
                { k: "Orders placed", v: a.totals.orders, d: a.totals.ordersDelta },
                { k: "Completed order value", v: a.totals.deliveredValue, d: a.totals.valueDelta, f: (n) => fmtRs(n) },
                { k: "Crop scans", v: a.totals.scans },
              ].map((m) => (
                <div key={m.k} className="p-5">
                  <dt className="text-sm text-ink-soft">{m.k}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-brand-900"><AnimatedNumber key={days} value={m.v} format={m.f} /></dd>
                  <div className="mt-2 h-6">{m.d !== undefined && <Delta v={m.d} />}</div>
                </div>
              ))}
            </dl>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="mb-1 font-heading text-lg font-bold text-brand-900">Orders per day</h2>
              <p className="mb-3 text-sm text-ink-soft">Orders placed by buyers.</p>
              <LineChart height={230} labels={a.labels.map(shortDay)} ariaLabel="Orders per day" series={[{ name: "Orders", color: "#0E5A52", values: a.orderCount, area: true }]} />
            </Card>
            <Card>
              <h2 className="mb-1 font-heading text-lg font-bold text-brand-900">New registrations</h2>
              <p className="mb-3 text-sm text-ink-soft">Farmers and buyers who joined each day.</p>
              <LineChart height={230} labels={a.labels.map(shortDay)} ariaLabel="New registrations per day" series={[{ name: "New users", color: "#F2A93B", values: a.registrations, area: true }]} />
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <h2 className="mb-4 font-heading text-lg font-bold text-brand-900">Users by role</h2>
              <Donut centerLabel="accounts" items={a.usersByRole.map((u, i) => ({ ...u, color: i === 0 ? "#0E5A52" : "#F2A93B" }))} />
            </Card>
            <Card>
              <h2 className="mb-4 font-heading text-lg font-bold text-brand-900">Orders by status</h2>
              <BarList key={days} items={a.ordersByStatus.map((o) => ({ label: statusLabel[o.status], value: o.value, color: statusColor[o.status] }))} emptyText="No orders in this period." />
            </Card>
            <Card>
              <h2 className="mb-4 font-heading text-lg font-bold text-brand-900">Listings</h2>
              <Donut centerLabel="listings" items={a.listingsByStatus.map((l) => ({ label: listingLabel[l.status], value: l.value, color: listingColor[l.status] }))} />
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <h2 className="mb-1 font-heading text-lg font-bold text-brand-900">Disease detection requests</h2>
              <p className="mb-3 text-sm text-ink-soft">Photos farmers sent to the crop doctor each day.</p>
              <LineChart height={230} labels={a.labels.map(shortDay)} ariaLabel="Disease detection requests per day" series={[{ name: "Scans", color: "#4FA23F", values: a.scans, area: true }]} />
            </Card>
            <Card className="lg:col-span-2">
              <h2 className="mb-4 font-heading text-lg font-bold text-brand-900">What the scans found</h2>
              <BarList key={days} items={a.topDiseases.map((d, i) => ({ ...d, color: d.label === "Healthy crop" ? "#4FA23F" : ["#D64545", "#F2A93B", "#0E5A52", "#2F7FD1", "#7A8782"][i % 5] }))} />
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
