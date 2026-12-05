import { Bell, CheckCheck, ClipboardList, Flag, LineChart as PriceIcon, UserPlus } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import { useAsync } from "../../../hooks/useAsync";
import { cn } from "../../../utils/cn";
import { timeAgo } from "../utils/time";
import { listAdminNotifications, markAdminNotifications } from "../services/admin.service";

const icons = { listing: ClipboardList, report: Flag, user: UserPlus, price: PriceIcon };

export default function Notifications() {
  const { data, loading, setData } = useAsync(listAdminNotifications, []);
  async function read(id) {
    await markAdminNotifications(id);
    setData((list) => list.map((n) => (!id || n.id === id ? { ...n, read: true } : n)));
  }
  return (
    <>
      <PageHeader title="Notifications" description="Things on the platform that may need an admin." actions={<Button size="sm" variant="outline" leftIcon={CheckCheck} onClick={() => read()}>Mark all as read</Button>} />
      {loading ? <Skeleton className="h-48" /> : !data?.length ? (
        <EmptyState icon={Bell} title="You are all caught up" description="New alerts will show up here." />
      ) : (
        <Card padding="p-0">
          <ul className="divide-y divide-line">
            {data.map((n) => {
              const Icon = icons[n.type] || Bell;
              return (
                <li key={n.id}>
                  <button type="button" onClick={() => !n.read && read(n.id)} className={cn("flex w-full items-start gap-3 px-4 py-4 text-start hover:bg-surface-page", !n.read && "bg-brand-50/50")}>
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{n.title}</span><span className="block text-sm text-ink-soft">{n.body}</span><span className="mt-1 block text-xs text-ink-muted">{timeAgo(n.at)}</span></span>
                    {!n.read && <span className="mt-2 h-2.5 w-2.5 rounded-full bg-harvest-500" aria-label="Unread" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
