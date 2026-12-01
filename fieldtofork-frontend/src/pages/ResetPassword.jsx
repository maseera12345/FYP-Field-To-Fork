import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/FormFields";
import { apiRequest } from "../services/api";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError("");
    if (password !== confirm) return setError("Passwords do not match.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    try {
      await apiRequest(`/auth/reset-password/${encodeURIComponent(token)}`, { method: "POST", body: { password } });
      setDone(true);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-12">
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-7 shadow-card sm:p-10">
        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><KeyRound className="h-6 w-6" /></div>
        {done ? <><CheckCircle2 className="h-8 w-8 text-leaf-600" /><h1 className="mt-3 text-3xl font-bold text-brand-900">Password updated</h1><p className="mt-3 text-sm text-ink-soft">Your password has been changed. You can now sign in with your new password.</p><Button className="mt-7 w-full" onClick={() => navigate("/login")}>Go to sign in</Button></> :
          <><p className="text-sm font-semibold uppercase tracking-[.16em] text-leaf-600">Secure your account</p><h1 className="mt-2 text-3xl font-bold text-brand-900">Create a new password</h1><p className="mt-3 text-sm text-ink-soft">Choose a strong password with at least 8 characters.</p>
            {error && <div role="alert" className="mt-5 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger">{error}</div>}
            <form onSubmit={submit} className="mt-7 space-y-5">
              <div className="relative"><Input label="New password" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-[38px] p-1.5 text-ink-muted" aria-label="Toggle password visibility">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
              <Input label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
              <Button type="submit" className="w-full" size="lg" loading={busy}>Update password</Button>
            </form>
          </>}
        <Link to="/login" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
      </div>
    </section>
  );
}
