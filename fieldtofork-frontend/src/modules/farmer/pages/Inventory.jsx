import { useState } from "react";
import { AlertTriangle, History, Package } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { Input } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatCard from "../../../components/dashboard/StatCard";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import { useAsync } from "../../../hooks/useAsync";
import { fmtDateTime } from "../../../utils/format";
import { listInventory, stockHistory, stockState, updateStock } from "../services/farmer.service";

export default function Inventory() {
  const { data, loading, error, setData } = useAsync(listInventory, []);
  const [editing, setEditing] = useState(null);
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function open(c) {
    setEditing(c);
    setQty(String(c.quantityAvailable));
    setReason("");
    setFormError("");
    stockHistory(c.id).then(setHistory);
  }

  async function save() {
    const n = Number(qty);
    if (qty === "" || !(n >= 0)) return setFormError("Enter a valid quantity (0 or more).");
    setSaving(true);
    const updated = await updateStock(editing.id, n, reason);
    setData((list) => list.map((c) => (c.id === updated.id ? { ...updated } : c)));
    setSaving(false);
    setEditing(null);
  }

  const crops = data || [];
  const low = crops.filter((c) => stockState(c) === "low").length;
  const out = crops.filter((c) => stockState(c) === "out_of_stock").length;

  return (
    <>
      <PageHeader title="Inventory" description="Keep stock accurate so buyers never order what you do not have." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Products" value={crops.length} icon={Package} />
        <StatCard label="Low stock" value={low} icon={AlertTriangle} tone="harvest" />
        <StatCard label="Out of stock" value={out} icon={AlertTriangle} tone="danger" />
      </div>

      {loading ? <Skeleton className="h-64" /> : (
        <Card padding="p-0" className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface-alt text-xs uppercase text-ink-muted"><tr><th className="px-4 py-3">Crop</th><th className="px-4 py-3">In stock</th><th className="px-4 py-3">Alert at</th><th className="px-4 py-3">State</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-line">
              {crops.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold text-ink">{c.name}</td>
                  <td className="px-4 py-3">{c.quantityAvailable} {c.unit}</td>
                  <td className="px-4 py-3 text-ink-soft">{c.lowStockAt} {c.unit}</td>
                  <td className="px-4 py-3"><StatusBadge status={stockState(c)} /></td>
                  <td className="px-4 py-3 text-right"><Button size="sm" variant="outline" onClick={() => open(c)}>Update stock</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Update stock: ${editing?.name || ""}`} footer={<><Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={save}>Save</Button></>}>
        <div className="space-y-3">
          {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
          <Input label={`New quantity (${editing?.unit})`} type="number" min="0" value={qty} onChange={(e) => setQty(e.target.value)} />
          <Input label="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="New harvest, damaged, sold offline..." />
          {history.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink"><History className="h-4 w-4" /> Recent changes</p>
              <ul className="max-h-32 space-y-1 overflow-y-auto text-xs">
                {history.map((h) => <li key={h.id} className="flex justify-between gap-2"><span>{h.reason}</span><span className={h.change < 0 ? "text-danger" : "text-leaf-600"}>{h.change > 0 ? "+" : ""}{h.change} · {fmtDateTime(h.at)}</span></li>)}
              </ul>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
