import { TrendingDown, TrendingUp } from "lucide-react";
import Badge from "../../../components/ui/Badge";

// Compares the farmer's price with the mandi price (price transparency, FR-5.5).
export default function MandiTag({ crop }) {
  if (!crop.mandiPrice) return null;
  const d = ((crop.pricePerUnit - crop.mandiPrice) / crop.mandiPrice) * 100;
  if (d <= -1) return <Badge tone="leaf" icon={TrendingDown}>{Math.abs(d).toFixed(1)}% below mandi</Badge>;
  if (d >= 1) return <Badge tone="harvest" icon={TrendingUp}>{d.toFixed(1)}% above mandi</Badge>;
  return <Badge tone="neutral">At mandi rate</Badge>;
}
