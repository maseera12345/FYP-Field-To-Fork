import { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/FormFields";
import { apiRequest } from "../services/api";

export default function ResendVerification() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devUrl, setDevUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(""); setMessage(""); setDevUrl("");
    try {
      const res = await apiRequest("/auth/resend-verification", { method: "POST", body: { email: email.trim() } });
      setMessage(res.message); setDevUrl(res.data?.developmentVerificationUrl || "");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-12"><div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-7 shadow-card sm:p-10">
    <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><MailCheck className="h-6 w-6" /></div>
    <h1 className="text-3xl font-bold text-brand-900">Resend verification email</h1><p className="mt-3 text-sm leading-6 text-ink-soft">Enter your account email and we’ll send a fresh verification link if your account still needs verification.</p>
    {error && <p role="alert" className="mt-5 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
    {message && <div className="mt-5 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-800">{message}{devUrl && <p className="mt-2 break-all"><a className="underline" href={devUrl}>Open development verification link</a></p>}</div>}
    <form onSubmit={submit} className="mt-7 space-y-5"><Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /><Button type="submit" className="w-full" size="lg" loading={busy}>Resend verification link</Button></form>
    <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-brand-600">Back to sign in</Link>
  </div></section>;
}
