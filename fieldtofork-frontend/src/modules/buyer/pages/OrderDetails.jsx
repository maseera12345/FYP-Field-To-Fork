import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, MessageSquare, PackageCheck, XCircle } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { Textarea } from "../../../components/ui/FormFields";
import { PageLoader } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import PaymentBadge from "../components/PaymentBadge";
import { useAsync } from "../../../hooks/useAsync";
import { fmtDateTime, fmtRs } from "../../../utils/format";
import { cancelOrder, confirmReceipt, getMyOrder } from "../services/buyer.service";

export default function OrderDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const { data: order, loading, error, setData } = useAsync(() => getMyOrder(id), [id]);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");

  async function run(kind, fn) {
    setBusy(kind); setActionError("");
    try { setData(await fn()); setCancelling(false); }
    catch (e) { setActionError(e.message); }
    finally { setBusy(""); }
  }

  if (loading) return <PageLoader />;
  if (error || !order) return <p role="alert" className="text-danger">{error || "Order not found"}</p>;
  const canCancel = ["pending", "confirmed"].includes(order.status);
  const canConfirm = order.status === "shipped";

  return (
    <>
      <Link to="/buyer/orders" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to orders</Link>
      <PageHeader title={order.orderNumber} description={`Placed ${fmtDateTime(order.createdAt)}`} actions={<StatusBadge status={order.status} />} />
      {state?.message && <p role="status" className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600">{state.message}</p>}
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
              <tfoot><tr><td colSpan={3} className="px-4 py-3 text-right font-semibold">Total</td><td className="px-4 py-3 text-right font-heading font-bold text-brand-900">{fmtRs(order.totalAmount)}</td></tr></tfoot>
            </table>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-bold text-brand-900">Order tracking</h2>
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
            <h2 className="mb-3 text-lg font-bold text-brand-900">Farmer</h2>
            <p className="font-semibold text-ink">{order.farmer.name}</p>
            <p className="text-sm text-ink-soft">{order.farmer.city}</p>
            <Button to={`/buyer/chat?to=${encodeURIComponent(order.farmer.name)}`} variant="outline" size="sm" leftIcon={MessageSquare} className="mt-4 w-full">Message farmer</Button>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold text-brand-900">Delivery & payment</h2>
            <p className="text-sm text-ink-soft">{order.deliveryAddress}</p>
            {order.deliveryNote && <p className="mt-1 text-sm italic text-ink-muted">“{order.deliveryNote}”</p>}
            <div className="mt-3 flex items-center justify-between text-sm"><span className="text-ink-soft">Cash on delivery</span><PaymentBadge status={order.paymentStatus} /></div>
          </Card>

          {(canConfirm || canCancel) && (
            <Card>
              <h2 className="mb-3 text-lg font-bold text-brand-900">Actions</h2>
              <div className="grid gap-2">
                {canConfirm && <Button size="sm" leftIcon={PackageCheck} loading={busy === "confirm"} onClick={() => run("confirm", () => confirmReceipt(id))}>Confirm receipt</Button>}
                {canCancel && <Button size="sm" variant="danger" leftIcon={XCircle} onClick={() => setCancelling(true)}>Cancel order</Button>}
              </div>
              {canConfirm && <p className="mt-2 text-xs text-ink-muted">Confirm only after the produce has reached you. Cash is paid on delivery.</p>}
            </Card>
          )}
        </div>
      </div>

      <Modal open={cancelling} onClose={() => setCancelling(false)} title="Cancel this order?" footer={<><Button variant="ghost" size="sm" onClick={() => setCancelling(false)}>Keep order</Button><Button variant="danger" size="sm" loading={busy === "cancel"} onClick={() => run("cancel", () => cancelOrder(id, reason))}>Cancel order</Button></>}>
        <Textarea label="Reason (optional, shown to the farmer)" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </>
  );
}
