import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Trash2 } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import QtyStepper from "../components/QtyStepper";
import { useAsync } from "../../../hooks/useAsync";
import { cropImage } from "../utils/cropImage";
import { fmtRs } from "../../../utils/format";
import { getCart, removeFromCart, setCartQuantity } from "../services/buyer.service";

export default function Cart() {
  const { data, loading, reload, setData } = useAsync(getCart, []);
  const [error, setError] = useState("");
  const items = data || [];
  const unavailable = items.some((it) => it.crop.quantityAvailable < it.quantity || it.crop.status !== "active");
  const total = items.reduce((s, it) => s + it.quantity * it.crop.pricePerUnit, 0);

  async function changeQty(it, quantity) {
    setError("");
    try {
      await setCartQuantity(it.cropId, quantity);
      setData((list) => list.map((x) => (x.cropId === it.cropId ? { ...x, quantity } : x)));
    } catch (e) { setError(e.message); }
  }
  async function remove(it) { await removeFromCart(it.cropId); reload(); }

  return (
    <>
      <PageHeader title="Cart" description="Review your items. One order is created for each farmer." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      {loading ? <Skeleton className="h-56" /> : items.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="Your cart is empty" description="Browse the marketplace and add crops to your cart." action={<Button to="/buyer/marketplace" size="sm">Browse crops</Button>} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((it) => (
              <Card key={it.cropId} padding="p-4" className="flex flex-wrap items-center gap-4">
                <img src={cropImage(it.crop)} alt="" className="h-20 w-20 rounded-xl bg-brand-50 object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
                <div className="min-w-0 flex-1">
                  <Link to={`/buyer/marketplace/${it.cropId}`} className="font-semibold text-brand-900 hover:underline">{it.crop.name}</Link>
                  <p className="text-xs text-ink-soft">{it.crop.farmerName} · {fmtRs(it.crop.pricePerUnit)} / {it.crop.unit}</p>
                  {it.crop.quantityAvailable < it.quantity && <p className="text-xs font-medium text-danger">Only {it.crop.quantityAvailable} {it.crop.unit} left. Reduce the quantity.</p>}
                </div>
                <QtyStepper value={it.quantity} max={Math.max(1, it.crop.quantityAvailable)} onChange={(n) => changeQty(it, n)} label={`Quantity of ${it.crop.name}`} />
                <p className="w-28 text-end font-heading font-bold text-brand-900">{fmtRs(it.quantity * it.crop.pricePerUnit)}</p>
                <button type="button" onClick={() => remove(it)} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label={`Remove ${it.crop.name}`}><Trash2 className="h-4 w-4" /></button>
              </Card>
            ))}
          </div>

          <Card className="h-fit">
            <h2 className="mb-3 text-lg font-bold text-brand-900">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink-soft">Items</dt><dd>{items.length}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Farmers</dt><dd>{new Set(items.map((i) => i.crop.farmerId)).size}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-semibold">Total</dt><dd className="font-heading font-bold text-brand-900">{fmtRs(total)}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-ink-muted">Payment and delivery are arranged directly with the farmer (cash on delivery).</p>
            {unavailable
              ? <Button className="mt-4 w-full" disabled>Fix quantities to continue</Button>
              : <Button to="/buyer/checkout" className="mt-4 w-full">Proceed to checkout</Button>}
          </Card>
        </div>
      )}
    </>
  );
}
