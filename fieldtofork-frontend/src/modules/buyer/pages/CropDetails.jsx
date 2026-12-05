import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Heart, MapPin, MessageSquare, Phone, ShoppingCart, User } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Badge from "../../../components/ui/Badge";
import { PageLoader } from "../../../components/ui/Loader";
import MandiTag from "../components/MandiTag";
import QtyStepper from "../components/QtyStepper";
import DeliveryFields, { emptyDelivery, validateDelivery } from "../components/DeliveryFields";
import { useAuth } from "../../../context/AuthContext";
import { useAsync } from "../../../hooks/useAsync";
import { cropImage } from "../utils/cropImage";
import { fmtDate, fmtRs } from "../../../utils/format";
import { cn } from "../../../utils/cn";
import { addToCart, getCropDetails, getWishlistIds, placeOrder, toggleWishlist } from "../services/buyer.service";

export default function CropDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: crop, loading, error } = useAsync(() => getCropDetails(id), [id]);
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(false);
  const [notice, setNotice] = useState(null);
  const [ordering, setOrdering] = useState(false);
  const [delivery, setDelivery] = useState(() => emptyDelivery(user));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => { getWishlistIds().then((ids) => setWished(ids.includes(id))); }, [id]);

  if (loading) return <PageLoader />;
  if (error || !crop) {
    return (
      <div>
        <p role="alert" className="mb-4 text-danger">{error || "Listing not found."}</p>
        <Button to="/buyer/marketplace" variant="outline" size="sm">Back to marketplace</Button>
      </div>
    );
  }

  const soldOut = crop.quantityAvailable <= 0;
  const total = qty * crop.pricePerUnit;

  async function wish() { setWished((await toggleWishlist(id)).includes(id)); }
  async function addCart() {
    setNotice(null);
    try { await addToCart(id, qty); setNotice({ type: "ok", text: "Added to your cart." }); }
    catch (e) { setNotice({ type: "err", text: e.message }); }
  }
  async function submitOrder() {
    const e = validateDelivery(delivery);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setOrderError("");
    try {
      const [order] = await placeOrder({ items: [{ cropId: id, quantity: qty }], delivery, buyerName: user.name });
      navigate(`/buyer/orders/${order.id}`, { state: { message: `Order ${order.orderNumber} placed. The farmer has been notified.` } });
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Link to="/buyer/marketplace" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to marketplace</Link>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-line bg-brand-50">
          <img src={cropImage(crop)} alt={crop.name} onError={(e) => (e.currentTarget.style.display = "none")} className="h-72 w-full object-cover sm:h-96" />
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-2 flex flex-wrap gap-2"><Badge tone="brand" className="capitalize">{crop.category}</Badge><MandiTag crop={crop} /></div>
            <h1 className="font-heading text-2xl font-bold text-brand-900 sm:text-3xl">{crop.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft"><MapPin className="h-4 w-4" />{crop.location}</p>
          </div>

          <div>
            <p className="font-heading text-3xl font-bold text-brand-900">{fmtRs(crop.pricePerUnit)} <span className="text-base font-medium text-ink-muted">/ {crop.unit}</span></p>
            {crop.mandiPrice && <p className="text-sm text-ink-soft">Mandi price: {fmtRs(crop.mandiPrice)} / {crop.unit}</p>}
            <p className={cn("mt-1 text-sm font-medium", soldOut ? "text-danger" : "text-leaf-600")}>{soldOut ? "Out of stock" : `${crop.quantityAvailable} ${crop.unit} available`}</p>
          </div>

          {crop.description && <p className="text-sm leading-relaxed text-ink-soft">{crop.description}</p>}
          <p className="flex items-center gap-1.5 text-sm text-ink-soft"><Calendar className="h-4 w-4" />Harvested {fmtDate(crop.harvestDate)}</p>

          {!soldOut && (
            <Card padding="p-4">
              <p className="mb-2 text-sm font-medium text-ink">Quantity ({crop.unit})</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <QtyStepper value={qty} max={crop.quantityAvailable} onChange={setQty} />
                <p className="text-sm text-ink-soft">Total <span className="font-heading text-lg font-bold text-brand-900">{fmtRs(total)}</span></p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => { setOrderError(""); setOrdering(true); }}>Place order</Button>
                <Button variant="outline" leftIcon={ShoppingCart} onClick={addCart}>Add to cart</Button>
                <Button variant="ghost" leftIcon={Heart} onClick={wish} aria-pressed={wished}>{wished ? "Saved" : "Save"}</Button>
              </div>
              {notice && <p role="status" className={`mt-3 text-sm ${notice.type === "ok" ? "text-leaf-600" : "text-danger"}`}>{notice.text} {notice.type === "ok" && <Link to="/buyer/cart" className="font-semibold underline">Go to cart</Link>}</p>}
            </Card>
          )}

          <Card padding="p-4">
            <h2 className="mb-2 text-sm font-bold text-brand-900">Sold by</h2>
            <p className="flex items-center gap-2 font-semibold text-ink"><User className="h-4 w-4 text-brand-600" />{crop.farmer.name}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft"><MapPin className="h-4 w-4" />{crop.farmer.city}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft"><Phone className="h-4 w-4" />Contact through chat to negotiate</p>
            <Button to={`/buyer/chat?to=${encodeURIComponent(crop.farmer.name)}`} variant="outline" size="sm" leftIcon={MessageSquare} className="mt-3">Message farmer</Button>
          </Card>
        </div>
      </div>

      <Modal
        open={ordering} onClose={() => setOrdering(false)} title="Confirm your order" size="lg"
        footer={<><Button variant="ghost" size="sm" onClick={() => setOrdering(false)}>Cancel</Button><Button size="sm" loading={busy} onClick={submitOrder}>Place order · {fmtRs(total)}</Button></>}
      >
        <div className="space-y-4">
          {orderError && <p role="alert" className="rounded-xl bg-danger/5 p-3 text-sm text-danger">{orderError}</p>}
          <p className="rounded-xl bg-brand-50 p-3 text-sm text-ink">{qty} {crop.unit} of <strong>{crop.name}</strong> from {crop.farmer.name}. Payment: <strong>cash on delivery</strong>.</p>
          <DeliveryFields value={delivery} onChange={setDelivery} errors={errors} />
        </div>
      </Modal>
    </>
  );
}
