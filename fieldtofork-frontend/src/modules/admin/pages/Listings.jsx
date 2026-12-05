import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, Check, EyeOff, Eye, MapPin, Search, ShieldCheck, Trash2, User } from "lucide-react";
import Button from "../../../components/ui/Button";
import { Input, Select } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import DataTable from "../components/DataTable";
import Drawer from "../components/Drawer";
import ReasonDialog from "../components/ReasonDialog";
import SegmentedTabs from "../components/SegmentedTabs";
import { ListingStatus } from "../components/Pills";
import { useToast } from "../components/Toast";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { cropImage } from "../utils/cropImage";
import { timeAgo } from "../utils/time";
import { listListings, moderateListing } from "../services/admin.service";

const HIDE_PRESETS = ["Photo does not match the crop", "Price is far above the mandi rate", "Duplicate of another listing", "Description is misleading"];
const REMOVE_PRESETS = ["Not a genuine crop listing", "Repeated policy violations", "Spam or duplicate content"];
const categories = ["wheat", "rice", "maize", "cotton", "vegetables", "fruits", "other"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));

// UC-4.2 Moderate listings: review, approve, hide or remove. The farmer is notified of hide / remove.
export default function Listings() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "all";
  const { data, loading, error, reload } = useAsync(listListings, []);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [openId, setOpenId] = useState(null);
  const [dialog, setDialog] = useState(null); // "hide" | "remove"
  const [busy, setBusy] = useState(false);

  const all = data || [];
  const match = {
    all: () => true, review: (l) => l.status === "pending", reported: (l) => l.reportCount > 0 && l.status !== "hidden",
    live: (l) => l.status === "active", hidden: (l) => l.status === "hidden",
  };
  const tabs = [["all", "All"], ["review", "Needs review"], ["reported", "Reported"], ["live", "Live"], ["hidden", "Hidden"]].map(([value, label]) => ({ value, label, count: all.filter(match[value]).length }));
  const rows = useMemo(() => all.filter((l) => match[tab](l) && (!category || l.category === category) && (!q || `${l.name} ${l.farmerName} ${l.location}`.toLowerCase().includes(q.toLowerCase()))), [all, tab, category, q]); // eslint-disable-line
  const l = all.find((x) => x.id === openId);

  async function run(action, reason) {
    setBusy(true);
    try {
      const res = await moderateListing(openId, action, reason);
      const verb = { approve: "approved", restore: "restored", hide: "hidden", remove: "removed" }[action];
      toast.success(`Listing ${verb}`, res.farmerNotified ? `${l.farmerName} has been notified.` : "");
      setDialog(null);
      if (action === "remove") setOpenId(null);
      reload();
    } catch (e) {
      toast.error("Nothing was changed", e.message); // e.g. the farmer already removed it
      setDialog(null); setOpenId(null); reload();
    } finally { setBusy(false); }
  }

  const columns = [
    { key: "name", label: "Listing", sortValue: (x) => x.name, render: (x) => (
      <div className="flex items-center gap-3"><img src={cropImage(x.category)} alt="" className="h-10 w-10 rounded-lg bg-brand-50 object-cover" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
        <div className="min-w-0"><p className="truncate font-semibold text-ink">{x.name}</p><p className="truncate text-xs text-ink-muted capitalize">{x.category}</p></div></div>) },
    { key: "farmerName", label: "Farmer", sortValue: (x) => x.farmerName, render: (x) => <span className="text-ink-soft">{x.farmerName}</span> },
    { key: "pricePerUnit", label: "Price", sortValue: (x) => x.pricePerUnit, render: (x) => <span>{fmtRs(x.pricePerUnit)} <span className="text-xs text-ink-muted">/ {x.unit}</span></span> },
    { key: "createdAt", label: "Listed", sortValue: (x) => new Date(x.createdAt).getTime(), render: (x) => <span className="text-ink-soft">{timeAgo(x.createdAt)}</span> },
    { key: "status", label: "Status", sortValue: (x) => x.status, render: (x) => <ListingStatus listing={x} /> },
  ];

  return (
    <>
      <PageHeader title="Listings" description="Review new crop listings, handle buyer reports, and keep the marketplace trustworthy." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs label="Listing filter" tabs={tabs} value={tab} onChange={(v) => setParams(v === "all" ? {} : { tab: v })} />
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <div className="min-w-[14rem] flex-1"><Input placeholder="Search crop, farmer or city" aria-label="Search listings" value={q} onChange={(e) => setQ(e.target.value)} icon={Search} /></div>
          <div className="w-40"><Select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={categories} placeholder="All categories" /></div>
        </div>
      </div>

      {loading && !data ? <Skeleton className="h-96" /> : (
        <DataTable columns={columns} rows={rows} onRowClick={(r) => setOpenId(r.id)} empty={<EmptyState icon={ShieldCheck} title="Nothing to review here" description="No listings match this filter." />} />
      )}

      <Drawer open={!!l} onClose={() => setOpenId(null)} title={l?.name} subtitle={l ? `Listed ${timeAgo(l.createdAt)}` : ""}
        footer={l && (
          <>
            {l.status === "pending" && <Button size="sm" leftIcon={Check} loading={busy} onClick={() => run("approve")}>Approve listing</Button>}
            {l.status === "active" && l.reportCount > 0 && <Button size="sm" variant="outline" leftIcon={Check} loading={busy} onClick={() => run("approve")}>Dismiss reports</Button>}
            {l.status === "hidden" && <Button size="sm" leftIcon={Eye} loading={busy} onClick={() => run("restore")}>Restore listing</Button>}
            {l.status !== "hidden" && <Button size="sm" variant="outline" leftIcon={EyeOff} onClick={() => setDialog("hide")}>Hide</Button>}
            <Button size="sm" variant="danger" leftIcon={Trash2} onClick={() => setDialog("remove")}>Remove</Button>
          </>)}>
        {l && (
          <div className="space-y-5">
            <img src={cropImage(l.category)} alt={l.name} className="h-52 w-full rounded-2xl bg-brand-50 object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
            <div className="flex flex-wrap items-center gap-2"><ListingStatus listing={l} /><span className="text-sm capitalize text-ink-soft">{l.category}</span></div>
            {l.reportCount > 0 && l.status !== "hidden" && (
              <div role="note" className="flex gap-3 rounded-2xl bg-[#FBE9E9] p-4 text-sm text-[#7A1F1F]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><p><strong>{l.reportCount} buyer{l.reportCount > 1 ? "s" : ""} reported this listing.</strong> Reason: {l.reportReason}.</p></div>)}
            {l.status === "hidden" && l.moderationNote && <div className="rounded-2xl bg-surface-alt p-4 text-sm text-ink-soft"><strong className="text-ink">Hidden because:</strong> {l.moderationNote}</div>}
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[["Price", `${fmtRs(l.pricePerUnit)} / ${l.unit}`], ["Quantity", `${l.quantity} ${l.unit}`]].map(([k, v]) => <div key={k} className="rounded-2xl bg-surface-page p-3"><dt className="text-xs text-ink-muted">{k}</dt><dd className="mt-1 font-display text-lg font-semibold text-brand-900">{v}</dd></div>)}
            </dl>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li className="flex items-center gap-3"><User className="h-4 w-4 text-brand-600" />{l.farmerName}</li>
              <li className="flex items-center gap-3"><MapPin className="h-4 w-4 text-brand-600" />{l.location}</li>
            </ul>
          </div>
        )}
      </Drawer>

      <ReasonDialog open={dialog === "hide"} onClose={() => setDialog(null)} loading={busy} presets={HIDE_PRESETS} confirmLabel="Hide listing" danger={false}
        title="Hide this listing" description="Buyers will no longer see it. The farmer is notified and can fix the problem." onConfirm={(r) => run("hide", r)} />
      <ReasonDialog open={dialog === "remove"} onClose={() => setDialog(null)} loading={busy} presets={REMOVE_PRESETS} confirmLabel="Remove listing"
        title="Remove this listing" description="This permanently deletes the listing. The farmer is notified." onConfirm={(r) => run("remove", r)} />
    </>
  );
}
