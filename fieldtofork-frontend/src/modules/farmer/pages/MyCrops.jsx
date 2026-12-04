import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Pencil, PlusCircle, Search, Sprout, Trash2 } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import { Input } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import EmptyState from "../../../components/dashboard/EmptyState";
import FilterTabs from "../../../components/dashboard/FilterTabs";
import ConfirmDialog from "../../../components/dashboard/ConfirmDialog";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { deleteCrop, listCrops, setCropStatus } from "../services/farmer.service";

const tabs = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Hidden" },
  { value: "out_of_stock", label: "Out of stock" },
];

export default function MyCrops() {
  const { data, loading, error, setData } = useAsync(listCrops, []);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const rows = useMemo(
    () => (data || []).filter((c) => (tab === "all" || c.status === tab) && c.name.toLowerCase().includes(q.toLowerCase())),
    [data, q, tab]
  );

  async function toggle(c) {
    const next = c.status === "active" ? "inactive" : "active";
    await setCropStatus(c.id, next);
    setData((list) => list.map((x) => (x.id === c.id ? { ...x, status: next } : x)));
  }

  async function confirmDelete() {
    setBusy(true);
    setMessage("");
    try {
      await deleteCrop(toDelete.id);
      setData((list) => list.filter((x) => x.id !== toDelete.id));
      setToDelete(null);
    } catch (err) {
      setMessage(err.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="My crops" description="Manage the listings buyers see in the marketplace." actions={<Button to="/farmer/crops/new" leftIcon={PlusCircle} size="sm">Add crop</Button>} />
      {(error || message) && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error || message}</p>}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs tabs={tabs} value={tab} onChange={setTab} />
        <div className="w-full sm:w-64"><Input placeholder="Search crops" value={q} onChange={(e) => setQ(e.target.value)} icon={Search} aria-label="Search crops" /></div>
      </div>

      {loading ? (
        <Skeleton className="h-64" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Sprout} title="No crops found" description="Add your first listing or change the filters." action={<Button to="/farmer/crops/new" size="sm">Add crop</Button>} />
      ) : (
        <Card padding="p-0" className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-surface-alt text-xs uppercase tracking-wide text-ink-muted">
              <tr><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-xs capitalize text-ink-muted">{c.category} · {c.location}</p>
                  </td>
                  <td className="px-4 py-3">{fmtRs(c.pricePerUnit)} <span className="text-xs text-ink-muted">/ {c.unit}</span></td>
                  <td className="px-4 py-3">{c.quantityAvailable} {c.unit}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1"><StatusBadge status={c.status} />{!c.isApproved && <Badge tone="warning">Awaiting approval</Badge>}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => toggle(c)} className="rounded-lg p-2 text-ink-soft hover:bg-brand-50" aria-label={c.status === "active" ? "Hide listing" : "Show listing"}>
                        {c.status === "active" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <Link to={`/farmer/crops/${c.id}/edit`} className="rounded-lg p-2 text-ink-soft hover:bg-brand-50" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                      <button type="button" onClick={() => setToDelete(c)} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={confirmDelete} loading={busy} danger confirmLabel="Delete" title="Delete this listing?" message={`"${toDelete?.name}" will be removed from the marketplace.`} />
    </>
  );
}
