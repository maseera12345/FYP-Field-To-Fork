import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/FormFields";
import { apiRequest } from "../services/api";

export default function ChangePassword() {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(""); setMessage("");
    if (newPassword !== confirm) return setError("New passwords do not match.");
    if (newPassword.length < 8) return setError("New password must be at least 8 characters.");
    setBusy(true);
    try {
      const res = await apiRequest("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } });
      setMessage(res.message); setCurrent(""); setNew(""); setConfirm("");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-12"><div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-7 shadow-card sm:p-10">
    <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><KeyRound className="h-6 w-6" /></div>
    <h1 className="text-3xl font-bold text-brand-900">Change password</h1><p className="mt-3 text-sm text-ink-soft">Update the password for your FieldToFork account.</p>
    {error && <p role="alert" className="mt-5 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
    {message && <p className="mt-5 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-800">{message}</p>}
    <form onSubmit={submit} className="mt-7 space-y-5">
      <Input label="Current password" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} required />
      <Input label="New password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNew(e.target.value)} required />
      <Input label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
      <Button type="submit" className="w-full" size="lg" loading={busy}>Save new password</Button>
    </form>
    <Link to="/" className="mt-6 inline-block text-sm font-semibold text-brand-600">Back to FieldToFork</Link>
  </div></section>;
}
