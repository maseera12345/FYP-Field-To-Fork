import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ClipboardList, EyeOff, Flag, LineChart as PriceIcon, UserX } from "lucide-react";
import Card from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import { Skeleton } from "../../../components/ui/Loader";
import AnimatedNumber from "../components/AnimatedNumber";
import LineChart from "../components/LineChart";
import SegmentedTabs from "../components/SegmentedTabs";
import { logDot } from "../components/Pills";
import { useAuth } from "../../../context/AuthContext";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { shortDay, timeAgo } from "../utils/time";
import { getOverview } from "../services/admin.service";

const ranges = [{ value: 14, label: "14 days" }, { value: 30, label: "30 days" }, { value: 90, label: "90 days" }];
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
const money = (n) => `Rs ${Math.round(n).toLocaleString("en-PK")}`;
const compact = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : Math.round(n));

export default function Overview() {
  const { user } = useAuth();
  const [days, setDays] = useState(30);
  const { data, error } = useAsync(() => getOverview(days), [days]);

  if (error) return <p role="alert" className="rounded-xl bg-danger/5 p-4 text-sm text-danger">{error}</p>;
  if (!data) return <div className="space-y-6"><Skeleton className="h-96" /><Skeleton className="h-28" /><Skeleton className="h-72" /></div>;

  const { analytics: a, queue, recentLogs } = data;
  const delta = a.totals.valueDelta;
  const deactivated = queue.deactivatedFarmers + queue.deactivatedBuyers;

  const items = [
    { icon: ClipboardList, count: queue.pendingListings, text: "listings are waiting for approval", to: "/admin/listings?tab=review", tone: "text-harvest-600 bg-harvest-50" },
    { icon: Flag, count: queue.reportedListings, text: "listings were reported by buyers", to: "/admin/listings?tab=reported", tone: "text-danger bg-[#FBE9E9]" },
    { icon: UserX, count: deactivated, text: "accounts are deactivated", to: queue.deactivatedFarmers >= queue.deactivatedBuyers ? "/admin/farmers?status=deactivated" : "/admin/buyers?status=deactivated", tone: "text-ink-soft bg-surface-alt" },
    { icon: PriceIcon, count: queue.stalePrices, text: "mandi prices are older than 2 days", to: "/admin/mandi-prices?filter=stale", tone: "text-brand-700 bg-brand-50" },
  ];
  const open = items.filter((i) => i.count > 0);

  return (
    <div className="space-y-6">
      {/* The pulse: one dark panel is the focal point of the whole dashboard */}
      <section className="overflow-hidden rounded-3xl bg-brand-900 p-6 text-white sm:p-8" aria-label="Marketplace pulse">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-white/65">{greet()}, {user?.name?.split(" ")[0]}. Here is the marketplace over the last {days} days.</p>
            <p className="mt-5 font-display text-5xl font-semibold leading-none sm:text-6xl">
              <AnimatedNumber value={a.totals.deliveredValue} format={money} key={days} />
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/70">
              completed order value
              <Badge tone={delta >= 0 ? "leaf" : "danger"}>{delta >= 0 ? "+" : ""}{delta}% vs previous {days} days</Badge>
            </p>
          </div>
          <SegmentedTabs dark label="Time range" tabs={ranges} value={days} onChange={setDays} />
        </div>

        <div className="mt-6">
          <LineChart dark height={250} labels={a.labels.map(shortDay)} ariaLabel={`Orders and new users per day for the last ${days} days`}
            series={[{ name: "Orders", color: "#F2A93B", values: a.orderCount, area: true }, { name: "New users", color: "#8FD07F", values: a.registrations }]} />
          <div className="mt-2 flex gap-5 text-xs text-white/70">
            <span className="flex items-center gap-2"><span className="h-2 w-5 rounded-full bg-harvest-500" />Orders per day</span>
            <span className="flex items-center gap-2"><span className="h-2 w-5 rounded-full bg-[#8FD07F]" />New users per day</span>
          </div>
        </div>
      </section>

      <Card padding="p-0">
        <dl className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            { k: "Registered users", v: a.totals.users, s: `${a.usersByRole[0].value} farmers and ${a.usersByRole[1].value} buyers` },
            { k: "Live listings", v: a.totals.activeListings, s: `${queue.pendingListings} more awaiting review` },
            { k: "Orders in progress", v: a.totals.inProgress, s: `${a.totals.orders} placed in ${days} days` },
            { k: "Crop scans", v: a.totals.scans, s: `Disease checks in ${days} days` },
          ].map((m) => (
            <div key={m.k} className="p-5 sm:border-b sm:border-line lg:border-b-0">
              <dt className="text-sm text-ink-soft">{m.k}</dt>
              <dd className="mt-1 font-display text-3xl font-semibold text-brand-900"><AnimatedNumber value={m.v} format={(n) => Math.round(n).toLocaleString("en-PK")} /></dd>
              <p className="mt-0.5 text-xs text-ink-muted">{m.s}</p>
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-brand-900">Needs your attention</h2>
            <Badge tone={open.length ? "harvest" : "leaf"}>{open.length ? `${open.length} open` : "All clear"}</Badge>
          </div>
          {open.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">No listings to review and no reported content. Nice work.</p>
          ) : (
            <ul className="space-y-2">
              {open.map((it) => (
                <li key={it.to}>
                  <Link to={it.to} className="group flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-brand-600 hover:bg-brand-50/50">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${it.tone}`}><it.icon className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 text-sm text-ink-soft"><span className="font-display text-2xl font-semibold text-brand-900"><AnimatedNumber value={it.count} duration={0.8} /></span> {it.text}</span>
                    <ChevronRight className="h-5 w-5 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand-600" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-brand-900">Latest activity</h2>
            <Link to="/admin/activity-logs" className="text-sm font-semibold text-brand-600">See all</Link>
          </div>
          <ol className="relative space-y-4 border-s border-line ps-5">
            {recentLogs.map((l) => (
              <li key={l.id} className="relative">
                <span className={`absolute -start-[25px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${logDot(l.action)}`} />
                <p className="text-sm font-medium text-ink">{l.actorName}</p>
                <p className="text-xs text-ink-soft">{l.action.toLowerCase()}</p>
                <p className="text-xs text-ink-muted">{timeAgo(l.createdAt)}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
