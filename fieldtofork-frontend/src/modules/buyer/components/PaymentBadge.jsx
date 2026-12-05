import Badge from "../../../components/ui/Badge";

const map = { cod_pending: ["warning", "COD pending"], paid: ["leaf", "Paid"], cancelled: ["neutral", "Cancelled"] };

export default function PaymentBadge({ status }) {
  const [tone, label] = map[status] || ["neutral", status];
  return <Badge tone={tone}>{label}</Badge>;
}
