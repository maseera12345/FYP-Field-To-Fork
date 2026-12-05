import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, LogOut, Mail, ShieldCheck } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import PageHeader from "../../../components/dashboard/PageHeader";
import { Avatar } from "../components/Pills";
import { useAuth } from "../../../context/AuthContext";
import { fmtStamp } from "../utils/time";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [since] = useState(() => new Date().toISOString());
  async function signOut() { await logout(); navigate("/login", { replace: true }); }

  return (
    <>
      <PageHeader title="Admin profile" description="This is the built-in administrator account for the platform." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="h-16 w-16 text-lg" tone="bg-brand-600 text-white" />
            <div><h2 className="font-heading text-xl font-bold text-brand-900">{user.name}</h2><Badge tone="harvest">Administrator</Badge></div>
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-surface-page p-4"><dt className="flex items-center gap-2 text-xs text-ink-muted"><Mail className="h-3.5 w-3.5" />Sign-in email</dt><dd className="mt-1 text-sm font-semibold text-ink">{user.email}</dd></div>
            <div className="rounded-2xl bg-surface-page p-4"><dt className="flex items-center gap-2 text-xs text-ink-muted"><ShieldCheck className="h-3.5 w-3.5" />Signed in at</dt><dd className="mt-1 text-sm font-semibold text-ink">{fmtStamp(since)}</dd></div>
          </dl>
          <div className="mt-6 flex gap-3 rounded-2xl border border-line p-4 text-sm text-ink-soft">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <p>Administrator accounts cannot be created from the website. This account is part of the system, so its name and password are changed by the development team, not from this screen.</p>
          </div>
        </Card>
        <Card className="h-fit">
          <h2 className="font-heading text-lg font-bold text-brand-900">Session</h2>
          <p className="mt-2 text-sm text-ink-soft">Sign out when you finish, especially on a shared computer.</p>
          <Button variant="outline" size="sm" leftIcon={LogOut} className="mt-4 w-full" onClick={signOut}>Sign out</Button>
        </Card>
      </div>
    </>
  );
}
