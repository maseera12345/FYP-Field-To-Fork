import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Phone, MapPin, Mail, Search, ShieldOff, ShieldCheck, Trash2, Users as UsersIcon } from "lucide-react";
import Button from "../../../components/ui/Button";
import { Input, Select } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import ConfirmDialog from "../../../components/dashboard/ConfirmDialog";
import EmptyState from "../../../components/dashboard/EmptyState";
import DataTable from "../components/DataTable";
import Drawer from "../components/Drawer";
import SegmentedTabs from "../components/SegmentedTabs";
import { Avatar, UserStatus, ActionPill } from "../components/Pills";
import { useToast } from "../components/Toast";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { fmtStamp, timeAgo } from "../utils/time";
import { deleteUser, getUserDetails, listUsers, setUserStatus } from "../services/admin.service";

// One page for both /admin/farmers and /admin/buyers (UC-4.1: view, search, activate, deactivate, delete).
export default function Users({ role }) {
  const label = role === "farmer" ? "Farmers" : "Buyers";
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "all";
  const { data, loading, error, reload } = useAsync(() => listUsers(role), [role]);
  const [q, setQ] = useState("");
  const [province, setProvince] = useState("");
  const [openId, setOpenId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { type: "toggle" | "delete", user }
  const [busy, setBusy] = useState(false);
  const details = useAsync(() => (openId ? getUserDetails(openId) : Promise.resolve(null)), [openId]);

  const users = data || [];
  const provinces = [...new Set(users.map((u) => u.province))].map((p) => ({ value: p, label: p }));
  const rows = useMemo(() => users.filter((u) =>
    (status === "all" || u.status === status) && (!province || u.province === province) &&
    (!q || `${u.name} ${u.email} ${u.city} ${u.phone}`.toLowerCase().includes(q.toLowerCase()))), [users, status, province, q]);
  const tabs = [
    { value: "all", label: "All", count: users.length },
    { value: "active", label: "Active", count: users.filter((u) => u.status === "active").length },
    { value: "deactivated", label: "Deactivated", count: users.filter((u) => u.status === "deactivated").length },
  ];
  const setStatus = (v) => setParams(v === "all" ? {} : { status: v });

  async function applyConfirm() {
    const { type, user } = confirm;
    setBusy(true);
    try {
      if (type === "delete") {
        await deleteUser(user.id);
        setOpenId(null);
        toast.success("Account deleted", `${user.name} and their data were removed. The action is in the activity log.`);
      } else {
        const next = user.status === "active" ? "deactivated" : "active";
        await setUserStatus(user.id, next);
        toast.success(next === "deactivated" ? "Account deactivated" : "Account activated", next === "deactivated" ? `${user.name} can no longer sign in.` : `${user.name} can sign in again.`);
      }
      setConfirm(null);
      reload();
      if (type !== "delete") details.reload();
    } catch (e) {
      toast.error("Could not update the account", e.message);
      setConfirm(null);
      reload();
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "name", label: "Name", sortValue: (u) => u.name, render: (u) => (
      <div className="flex items-center gap-3"><Avatar name={u.name} /><div className="min-w-0"><p className="truncate font-semibold text-ink">{u.name}</p><p className="truncate text-xs text-ink-muted">{u.email}</p></div></div>) },
    { key: "city", label: "Location", sortValue: (u) => u.city, render: (u) => <span className="text-ink-soft">{u.city}, {u.province}</span> },
    { key: "createdAt", label: "Joined", sortValue: (u) => new Date(u.createdAt).getTime(), render: (u) => <span className="text-ink-soft">{timeAgo(u.createdAt)}</span> },
    { key: "lastLoginAt", label: "Last seen", sortValue: (u) => new Date(u.lastLoginAt).getTime(), render: (u) => <span className="text-ink-soft">{timeAgo(u.lastLoginAt)}</span> },
    { key: "status", label: "Status", render: (u) => <UserStatus status={u.status} /> },
  ];

  const u = details.data?.user?.id === openId ? details.data.user : null; // avoids flashing the previous account
  return (
    <>
      <PageHeader title={label} description={`View, search and manage ${label.toLowerCase()} on the platform. Every change is written to the activity log.`} />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs label="Account status" tabs={tabs} value={status} onChange={setStatus} />
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <div className="min-w-[14rem] flex-1"><Input placeholder={`Search ${label.toLowerCase()}`} aria-label={`Search ${label.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} icon={Search} /></div>
          <div className="w-40"><Select aria-label="Province" value={province} onChange={(e) => setProvince(e.target.value)} options={provinces} placeholder="All provinces" /></div>
        </div>
      </div>

      {loading && !data ? <Skeleton className="h-96" /> : (
        <DataTable columns={columns} rows={rows} onRowClick={(r) => setOpenId(r.id)}
          empty={<EmptyState icon={UsersIcon} title="No accounts match" description="Try another search or clear the filters." />} />
      )}

      <Drawer open={!!openId} onClose={() => setOpenId(null)} title={u?.name || "Account"} subtitle={u ? `${role === "farmer" ? "Farmer" : "Buyer"} account` : ""}
        footer={u && (
          <>
            <Button size="sm" variant={u.status === "active" ? "outline" : "primary"} leftIcon={u.status === "active" ? ShieldOff : ShieldCheck} onClick={() => setConfirm({ type: "toggle", user: u })}>
              {u.status === "active" ? "Deactivate account" : "Activate account"}
            </Button>
            <Button size="sm" variant="danger" leftIcon={Trash2} onClick={() => setConfirm({ type: "delete", user: u })}>Delete account</Button>
          </>)}>
        {!u ? <Skeleton className="h-64" /> : (
          <div className="space-y-6">
            <div className="flex items-center gap-4"><Avatar name={u.name} size="h-16 w-16 text-lg" /><div><UserStatus status={u.status} /><p className="mt-1 text-xs text-ink-muted">Joined {fmtStamp(u.createdAt)}</p></div></div>
            <ul className="space-y-2.5 text-sm text-ink-soft">
              <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-brand-600" />{u.email}</li>
              <li className="flex items-center gap-3"><Phone className="h-4 w-4 text-brand-600" />{u.phone}</li>
              <li className="flex items-center gap-3"><MapPin className="h-4 w-4 text-brand-600" />{u.city}, {u.province}</li>
            </ul>
            <dl className="grid grid-cols-3 gap-3">
              {(role === "farmer"
                ? [["Listings", details.data.stats.listings], ["Orders received", details.data.stats.orders], ["Sales", fmtRs(details.data.stats.value)]]
                : [["Orders placed", details.data.stats.orders], ["In progress", details.data.stats.active], ["Spent", fmtRs(details.data.stats.value)]]
              ).map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-surface-page p-3"><dt className="text-xs text-ink-muted">{k}</dt><dd className="mt-1 font-display text-xl font-semibold text-brand-900">{v}</dd></div>))}
            </dl>
            <div>
              <h3 className="mb-2 text-sm font-bold text-brand-900">Recent activity</h3>
              {details.data.activity.length === 0 ? <p className="text-sm text-ink-muted">No activity recorded yet.</p> : (
                <ul className="space-y-2">{details.data.activity.map((l) => <li key={l.id} className="flex items-center justify-between gap-2 text-sm"><ActionPill action={l.action} /><span className="text-xs text-ink-muted">{timeAgo(l.createdAt)}</span></li>)}</ul>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={applyConfirm} loading={busy}
        danger={confirm?.type === "delete" || confirm?.user.status === "active"}
        confirmLabel={confirm?.type === "delete" ? "Delete account" : confirm?.user.status === "active" ? "Deactivate" : "Activate"}
        title={confirm?.type === "delete" ? "Delete this account?" : confirm?.user.status === "active" ? "Deactivate this account?" : "Activate this account?"}
        message={confirm?.type === "delete" ? `${confirm?.user.name} will be removed permanently along with their listings. This cannot be undone.` : confirm?.user.status === "active" ? `${confirm?.user.name} will be signed out and refused at login until you activate the account again.` : `${confirm?.user.name} will be able to sign in again.`} />
    </>
  );
}
