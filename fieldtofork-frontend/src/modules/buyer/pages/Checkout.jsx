import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Banknote, ShoppingCart } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import DeliveryFields, { emptyDelivery, validateDelivery } from "../components/DeliveryFields";
import { useAuth } from "../../../context/AuthContext";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { getCart, placeOrder } from "../services/buyer.service";

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading } = useAsync(getCart, []);
  const [delivery, setDelivery] = useState(() => emptyDelivery(user));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = data || [];
  const total = items.reduce((s, it) => s + it.quantity * it.crop.pricePerUnit, 0);

  const groups = Object.values(
    items.reduce((acc, it) => {
      const g = (acc[it.crop.farmerId] ||= { farmer: it.crop.farmerName, lines: [] });
      g.lines.push(it);
      return acc;
    }, {})
  );

  async function submit(e) {
    e.preventDefault();
    const v = validateDelivery(delivery);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true); setError("");
    try {
      const orders = await placeOrder({ items: items.map((i) => ({ cropId: i.cropId, quantity: i.quantity })), delivery, buyerName: user.name, fromCart: true });
      navigate("/buyer/orders", { state: { message: `${orders.length} order${orders.length > 1 ? "s" : ""} placed (${orders.map((o) => o.orderNumber).join(", ")}). Farmers have been notified.` } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Skeleton className="h-64" />;
  if (items.length === 0) return <EmptyState icon={ShoppingCart} title="Nothing to check out" description="Your cart is empty." action={<Button to="/buyer/marketplace" size="sm">Browse crops</Button>} />;

  return (
    <>
      <PageHeader title="Checkout" description="Confirm delivery details and place your order." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="mb-4 text-lg font-bold text-brand-900">Delivery details</h2>
            <DeliveryFields value={delivery} onChange={setDelivery} errors={errors} />
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold text-brand-900">Payment method</h2>
            <label className="flex items-center gap-3 rounded-xl border-2 border-brand-600 bg-brand-50 p-4">
              <input type="radio" checked readOnly className="accent-brand-600" />
              <Banknote className="h-5 w-5 text-brand-600" aria-hidden="true" />
              <span><span className="block text-sm font-semibold text-ink">Cash on delivery</span><span className="block text-xs text-ink-soft">Pay the farmer when the produce arrives.</span></span>
            </label>
            <p className="mt-2 text-xs text-ink-muted">Online payment (JazzCash, Easypaisa, card) is planned for a later version.</p>
          </Card>
        </div>

        <Card className="h-fit">
          <h2 className="mb-3 text-lg font-bold text-brand-900">Order summary</h2>
          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g.farmer}>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">From {g.farmer}</p>
                <ul className="mt-1 space-y-1 text-sm">
                  {g.lines.map((it) => <li key={it.cropId} className="flex justify-between gap-2"><span>{it.quantity} {it.crop.unit} {it.crop.name}</span><span>{fmtRs(it.quantity * it.crop.pricePerUnit)}</span></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-3"><span className="font-semibold">Total</span><span className="font-heading text-lg font-bold text-brand-900">{fmtRs(total)}</span></div>
          <Button type="submit" loading={busy} className="mt-4 w-full">Place order{groups.length > 1 ? "s" : ""}</Button>
        </Card>
      </form>
    </>
  );
}
