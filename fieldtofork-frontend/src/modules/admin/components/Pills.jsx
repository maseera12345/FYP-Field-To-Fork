import Badge from "../../../components/ui/Badge";

export const initials = (name = "") => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";

export function Avatar({ name, size = "h-9 w-9", tone = "bg-brand-50 text-brand-700" }) {
  return <span className={`flex ${size} shrink-0 items-center justify-center rounded-full text-xs font-bold ${tone}`} aria-hidden="true">{initials(name)}</span>;
}

export const UserStatus = ({ status }) => <Badge tone={status === "active" ? "leaf" : "neutral"}>{status === "active" ? "Active" : "Deactivated"}</Badge>;

export function ListingStatus({ listing }) {
  if (listing.status === "pending") return <Badge tone="warning">Awaiting review</Badge>;
  if (listing.status === "hidden") return <Badge tone="neutral">Hidden</Badge>;
  if (listing.reportCount > 0) return <Badge tone="danger">Reported ({listing.reportCount})</Badge>;
  return <Badge tone="leaf">Live</Badge>;
}

const logTone = (a) => (/SUSPEND|DELETE|REMOVE|HIDE/.test(a) ? "danger" : /ACTIVATE|APPROVE|RESTORE|ADD|IMPORT|REGISTER/.test(a) ? "leaf" : /REPORT|UPDATE/.test(a) ? "harvest" : "brand");
export const ActionPill = ({ action }) => <Badge tone={logTone(action)}>{action}</Badge>;
export const logDot = (a) => ({ danger: "bg-danger", leaf: "bg-leaf-500", harvest: "bg-harvest-500", brand: "bg-brand-500" }[logTone(a)]);
