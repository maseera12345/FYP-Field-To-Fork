import { Heart } from "lucide-react";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import CropCard from "../components/CropCard";
import { useState } from "react";
import { useAsync } from "../../../hooks/useAsync";
import { addToCart, listWishlist, toggleWishlist } from "../services/buyer.service";

export default function Wishlist() {
  const { data, loading, reload } = useAsync(listWishlist, []);
  const [notice, setNotice] = useState(null);

  async function remove(id) { await toggleWishlist(id); reload(); }
  async function add(id) {
    try { await addToCart(id, 1); setNotice({ type: "ok", text: "Added to your cart." }); }
    catch (e) { setNotice({ type: "err", text: e.message }); }
  }

  return (
    <>
      <PageHeader title="Wishlist" description="Crops you saved to buy later." />
      {notice && <p role="status" className={`mb-4 rounded-xl p-3 text-sm ${notice.type === "ok" ? "bg-leaf-50 text-leaf-600" : "bg-danger/5 text-danger"}`}>{notice.text}</p>}
      {loading ? <Skeleton className="h-64" /> : !data?.length ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart on any crop to save it here." action={<Button to="/buyer/marketplace" size="sm">Browse crops</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((c) => <CropCard key={c.id} crop={c} wished onWish={remove} onAdd={add} hideAdd={c.quantityAvailable <= 0} />)}
        </div>
      )}
    </>
  );
}
