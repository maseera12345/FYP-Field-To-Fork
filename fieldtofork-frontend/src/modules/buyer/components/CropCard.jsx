import { Link } from "react-router-dom";
import { Heart, MapPin, ShoppingCart, User } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import MandiTag from "./MandiTag";
import { cropImage } from "../utils/cropImage";
import { fmtRs } from "../../../utils/format";
import { cn } from "../../../utils/cn";

export default function CropCard({ crop, wished, onWish, onAdd, adding, hideAdd = false }) {
  const low = crop.quantityAvailable <= crop.lowStockAt;
  return (
    <Card hover padding="p-0" className="flex h-full flex-col overflow-hidden">
      <div className="relative h-44 overflow-hidden bg-brand-50">
        <Link to={`/buyer/marketplace/${crop.id}`} aria-label={`View ${crop.name}`}>
          <img src={cropImage(crop)} alt={crop.name} loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} className="h-full w-full object-cover transition duration-300 hover:scale-105" />
        </Link>
        <button
          type="button"
          onClick={() => onWish(crop.id)}
          aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute end-3 top-3 rounded-full bg-white/95 p-2 shadow-card"
        >
          <Heart className={cn("h-4 w-4", wished ? "fill-danger text-danger" : "text-ink-soft")} />
        </button>
        {low && <span className="absolute start-3 top-3"><Badge tone="warning">Only {crop.quantityAvailable} {crop.unit} left</Badge></span>}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <Link to={`/buyer/marketplace/${crop.id}`} className="font-heading text-base font-bold text-brand-900 hover:underline">{crop.name}</Link>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-soft"><User className="h-3.5 w-3.5" />{crop.farmerName}</p>
          <p className="flex items-center gap-1 text-xs text-ink-soft"><MapPin className="h-3.5 w-3.5" />{crop.location}</p>
        </div>
        <MandiTag crop={crop} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="font-heading text-lg font-bold text-brand-900">{fmtRs(crop.pricePerUnit)}</p>
            <p className="text-xs text-ink-muted">per {crop.unit} · {crop.quantityAvailable} {crop.unit} available</p>
          </div>
          {!hideAdd && <Button size="sm" variant="outline" leftIcon={ShoppingCart} loading={adding} onClick={() => onAdd(crop.id)}>Add</Button>}
        </div>
      </div>
    </Card>
  );
}
