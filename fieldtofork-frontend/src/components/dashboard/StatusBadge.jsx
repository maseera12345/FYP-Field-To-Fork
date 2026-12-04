import Badge from "../ui/Badge";

const map = {
  // orders
  pending: ["warning", "Pending"],
  confirmed: ["info", "Accepted"],
  shipped: ["brand", "Dispatched"],
  delivered: ["leaf", "Completed"],
  cancelled: ["neutral", "Cancelled"],
  rejected: ["danger", "Rejected"],
  // crops
  active: ["leaf", "Active"],
  inactive: ["neutral", "Hidden"],
  out_of_stock: ["danger", "Out of stock"],
  // stock
  in_stock: ["leaf", "In stock"],
  low: ["warning", "Low stock"],
};

export default function StatusBadge({ status }) {
  const [tone, label] = map[status] || ["neutral", status];
  return <Badge tone={tone}>{label}</Badge>;
}
