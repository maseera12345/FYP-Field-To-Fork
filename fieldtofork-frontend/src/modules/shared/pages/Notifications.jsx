import { Bell, CheckCheck, ClipboardList, MessageSquare, Package, Info } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import { useAsync } from "../../../hooks/useAsync";
import { useAuth } from "../../../context/AuthContext";
import { fmtDateTime } from "../../../utils/format";
import { cn } from "../../../utils/cn";
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../services/shared.service";

const icons = { order: ClipboardList, message: MessageSquare, stock: Package, system: Info };

export default function Notifications() {
  const { user } = useAuth();
  const { data, loading, setData } = useAsync(() => listNotifications(user.role), [user.role]);

  async function readOne(n) {
    if (n.read) return;
    await markNotificationRead(n.id);
    setData((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
  }
  async function readAll() {
    await markAllNotificationsRead(user.role);
    setData((list) => list.map((x) => ({ ...x, read: true })));
  }

  return (
    <>
      <PageHeader title="Notifications" description="Orders, messages and alerts in one place." actions={<Button variant="outline" size="sm" leftIcon={CheckCheck} onClick={readAll}>Mark all as read</Button>} />
      {loading ? <Skeleton className="h-48" /> : !data?.length ? (
        <EmptyState icon={Bell} title="You are all caught up" description="New notifications will show up here." />
      ) : (
        <Card padding="p-0">
          <ul className="divide-y divide-line">
            {data.map((n) => {
              const Icon = icons[n.type] || Info;
              return (
                <li key={n.id}>
                  <button type="button" onClick={() => readOne(n)} className={cn("flex w-full items-start gap-3 px-4 py-4 text-start hover:bg-surface-page", !n.read && "bg-brand-50/50")}>
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">{n.title}</span>
                      <span className="block text-sm text-ink-soft">{n.body}</span>
                      <span className="mt-1 block text-xs text-ink-muted">{fmtDateTime(n.at)}</span>
                    </span>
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
