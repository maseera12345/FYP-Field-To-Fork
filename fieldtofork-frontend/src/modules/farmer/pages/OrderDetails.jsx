import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, MessageSquare, Truck, PackageCheck, X } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { Textarea } from "../../../components/ui/FormFields";
import { PageLoader } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import { useAsync } from "../../../hooks/useAsync";
import { fmtDateTime, fmtRs } from "../../../utils/format";
import { NEXT_STATUS, getOrder, updateOrderStatus } from "../services/farmer.service";

const actionMeta = {
  confirmed: { label: "Accept order", icon: Check, variant: "primary" },
  rejected: { label: "Reject", icon: X, variant: "danger" },
  shipped: { label: "Mark as dispatched", icon: Truck, variant: "primary" },
  delivered: { label: "Mark as completed", icon: PackageCheck, variant: "primary" },
};

export default function OrderDetails() {
  const { id } = useParams();
  const { data: order, loading, error, setData } = useAsync(() => getOrder(id), [id]);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  async function change(status, note) {
    setBusy(status);
    setActionError("");
    try {
      setData(await updateOrderStatus(id, status, note));
      setRejecting(false);
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy("");
    }
  }

  if (loading) return <PageLoader />;
  if (error || !order) return <p role="alert" className="text-danger">{error || "Order not found"}</p>;
  const actions = NEXT_STATUS[order.status] || [];

  return (
    <>
      <Link to="/farmer/orders" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to orders</Link>
      <PageHeader title={order.orderNumber} description={`Placed ${fmtDateTime(order.createdAt)}`} actions={<StatusBadge status={order.status} />} />
      {actionError && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{actionError}</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card padding="p-0" className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-line bg-surface-alt text-xs uppercase text-ink-muted"><tr><th className="px-4 py-3">Item</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Price</th><th className="px-4 py-3 text-right">Total</th></tr></thead>
              <tbody className="divide-y divide-line">
                {order.items.map((it) => (
                  <tr key={it.cropId}><td className="px-4 py-3 font-medium text-ink">{it.name}</td><td className="px-4 py-3">{it.quantity} {it.unit}</td><td className="px-4 py-3">{fmtRs(it.unitPrice)}</td><td className="px-4 py-3 text-right">{fmtRs(it.unitPrice * it.quantity)}</td></tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={3} className="px-4 py-3 text-right font-semibold">Total (cash on delivery)</td><td className="px-4 py-3 text-right font-heading font-bold text-brand-900">{fmtRs(order.totalAmount)}</td></tr></tfoot>
            </table>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-bold text-brand-900">Order timeline</h2>
            <ol className="space-y-4 border-s-2 border-line ps-5">
              {order.timeline.map((t, i) => (
                <li key={i} className="relative">
                  <span className="absolute -start-[27px] top-1 h-3 w-3 rounded-full bg-brand-600" />
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={t.status} /><span className="text-xs text-ink-muted">{fmtDateTime(t.at)}</span></div>
                  {t.note && <p className="mt-1 text-sm text-ink-soft">{t.note}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 text-lg font-bold text-brand-900">Buyer</h2>
            <p className="font-semibold text-ink">{order.buyer.name}</p>
            <p className="text-sm text-ink-soft">{order.buyer.phone}</p>
            <p className="mt-2 text-sm text-ink-soft">{order.deliveryAddress}</p>
            <Button to={`/farmer/chat?to=${encodeURIComponent(order.buyer.name)}`} variant="outline" size="sm" leftIcon={MessageSquare} className="mt-4 w-full">Message buyer</Button>
          </Card>

          {actions.length > 0 && (
            <Card>
              <h2 className="mb-3 text-lg font-bold text-brand-900">Update status</h2>
              <div className="grid gap-2">
                {actions.map((s) => {
                  const m = actionMeta[s];
                  return <Button key={s} variant={m.variant} size="sm" leftIcon={m.icon} loading={busy === s} onClick={() => (s === "rejected" ? setRejecting(true) : change(s))}>{m.label}</Button>;
                })}
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal open={rejecting} onClose={() => setRejecting(false)} title="Reject this order" footer={<><Button variant="ghost" size="sm" onClick={() => setRejecting(false)}>Cancel</Button><Button variant="danger" size="sm" loading={busy === "rejected"} onClick={() => change("rejected", reason || "Rejected by farmer")}>Reject order</Button></>}>
        <Textarea label="Reason (shown to the buyer)" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
      </Modal>
    </>
  );
}
