import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, KeyRound, Leaf, Mail } from "lucide-react";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/FormFields";
import { apiRequest } from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await apiRequest("/auth/forgot-password", { method: "POST", body: { email: email.trim() } });
      setResult(response);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-12">
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-7 shadow-card sm:p-10">
        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><KeyRound className="h-6 w-6" /></div>
        <p className="text-sm font-semibold uppercase tracking-[.16em] text-leaf-600">Account recovery</p>
        <h1 className="mt-2 text-3xl font-bold text-brand-900">Forgot your password?</h1>
        <p className="mt-3 text-sm leading-6 text-ink-soft">Enter the email address linked to your FieldToFork account. We’ll send you a secure password reset link.</p>
        {error && <div role="alert" className="mt-5 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger">{error}</div>}
        {result && <div className="mt-5 rounded-xl border border-leaf-200 bg-leaf-50 p-4 text-sm text-leaf-800"><div className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5" /> Request received</div><p className="mt-2">{result.message}</p>{result.data?.developmentResetUrl && <p className="mt-3 break-all"><strong>Development reset link:</strong> <a className="underline" href={result.data.developmentResetUrl}>{result.data.developmentResetUrl}</a></p>}</div>}
        <form onSubmit={submit} className="mt-7 space-y-5">
          <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" icon={Mail} autoComplete="email" required />
          <Button type="submit" className="w-full" size="lg" loading={busy}>Send reset link</Button>
        </form>
        <Link to="/login" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-900"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
      </div>
    </section>
  );
}
