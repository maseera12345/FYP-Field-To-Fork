import { useMemo, useState } from "react";
import { Download, ScrollText, Search } from "lucide-react";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import { Input, Select } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import DataTable from "../components/DataTable";
import { ActionPill } from "../components/Pills";
import AnimatedNumber from "../components/AnimatedNumber";
import { useAsync } from "../../../hooks/useAsync";
import { DAY, dayKey, fmtStamp } from "../utils/time";
import { downloadFile, toCsv } from "../utils/csv";
import { listLogs } from "../services/admin.service";

const ranges = [{ value: "1", label: "Last 24 hours" }, { value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }];

// Audit trail (activity_logs collection): who did what, to which record, from which IP address.
export default function ActivityLogs() {
  const { data, loading, error } = useAsync(listLogs, []);
  const [q, setQ] = useState("");
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [range, setRange] = useState("");

  const logs = data || [];
  const actions = [...new Set(logs.map((l) => l.action))].sort().map((a) => ({ value: a, label: a }));
  const entities = [...new Set(logs.map((l) => l.entity))].sort().map((e) => ({ value: e, label: e }));
  const rows = useMemo(() => logs.filter((l) =>
    (!action || l.action === action) && (!entity || l.entity === entity) &&
    (!range || Date.now() - new Date(l.createdAt).getTime() <= Number(range) * DAY) &&
    (!q || `${l.actorName} ${l.action} ${l.entityId} ${l.ipAddress} ${l.note}`.toLowerCase().includes(q.toLowerCase()))), [logs, action, entity, range, q]);
  const adminCount = rows.filter((l) => l.userId === "admin-root").length;

  const exportCsv = () => downloadFile(`activity-log-${dayKey(Date.now())}.csv`, toCsv([["Time", "Actor", "Action", "Entity", "Entity ID", "Note", "IP address"], ...rows.map((l) => [fmtStamp(l.createdAt), l.actorName, l.action, l.entity, l.entityId, l.note, l.ipAddress])]));

  const columns = [
    { key: "createdAt", label: "Time", sortValue: (l) => new Date(l.createdAt).getTime(), render: (l) => <span className="whitespace-nowrap text-ink-soft">{fmtStamp(l.createdAt)}</span> },
    { key: "actorName", label: "Done by", sortValue: (l) => l.actorName, render: (l) => <span className="font-medium text-ink">{l.actorName}{l.userId === "admin-root" && <span className="ms-2 text-xs font-normal text-brand-600">admin</span>}</span> },
    { key: "action", label: "Action", sortValue: (l) => l.action, render: (l) => <ActionPill action={l.action} /> },
    { key: "entity", label: "Record", sortValue: (l) => l.entity, render: (l) => <div><p className="text-ink-soft">{l.entity}</p><p className="max-w-[16rem] truncate text-xs text-ink-muted">{l.note || l.entityId}</p></div> },
    { key: "ipAddress", label: "IP address", render: (l) => <span className="font-mono text-xs text-ink-soft">{l.ipAddress}</span> },
  ];

  return (
    <>
      <PageHeader title="Activity logs" description="A permanent record of important actions by users and admins, used for reports and investigations."
        actions={<Button size="sm" variant="outline" leftIcon={Download} onClick={exportCsv} disabled={rows.length === 0}>Export CSV</Button>} />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1"><Input placeholder="Search name, action or IP" aria-label="Search logs" value={q} onChange={(e) => setQ(e.target.value)} icon={Search} /></div>
        <Select aria-label="Action" value={action} onChange={(e) => setAction(e.target.value)} options={actions} placeholder="All actions" />
        <Select aria-label="Record type" value={entity} onChange={(e) => setEntity(e.target.value)} options={entities} placeholder="All records" />
        <Select aria-label="Period" value={range} onChange={(e) => setRange(e.target.value)} options={ranges} placeholder="All time" />
      </div>

      <Card padding="p-4" className="mb-4 flex flex-wrap items-baseline gap-x-8 gap-y-1">
        <p className="text-sm text-ink-soft"><span className="font-display text-2xl font-semibold text-brand-900"><AnimatedNumber value={rows.length} duration={0.5} /></span> entries</p>
        <p className="text-sm text-ink-soft"><span className="font-display text-2xl font-semibold text-brand-900"><AnimatedNumber value={adminCount} duration={0.5} /></span> by administrators</p>
      </Card>

      {loading && !data ? <Skeleton className="h-96" /> : (
        <DataTable columns={columns} rows={rows} pageSize={12} minWidth={760} empty={<EmptyState icon={ScrollText} title="No log entries" description="Nothing matches these filters." />} />
      )}
    </>
  );
}
