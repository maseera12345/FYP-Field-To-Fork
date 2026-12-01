import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, LoaderCircle, MailCheck, XCircle } from "lucide-react";
import Button from "../components/ui/Button";
import { apiRequest } from "../services/api";

export default function VerifyEmail() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true, error: "", success: false });
  useEffect(() => {
    let active = true;
    apiRequest(`/auth/verify-email/${encodeURIComponent(token)}`)
      .then(() => active && setState({ loading: false, error: "", success: true }))
      .catch((err) => active && setState({ loading: false, error: err.message, success: false }));
    return () => { active = false; };
  }, [token]);

  return <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-12"><div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-10">
    {state.loading ? <><LoaderCircle className="mx-auto h-10 w-10 animate-spin text-brand-600" /><h1 className="mt-5 text-2xl font-bold text-brand-900">Verifying your email…</h1></> :
      state.success ? <><CheckCircle2 className="mx-auto h-12 w-12 text-leaf-600" /><h1 className="mt-4 text-3xl font-bold text-brand-900">Email verified!</h1><p className="mt-3 text-sm text-ink-soft">Your FieldToFork email address is now verified.</p><Button to="/login" className="mt-7">Continue to sign in</Button></> :
      <><XCircle className="mx-auto h-12 w-12 text-danger" /><h1 className="mt-4 text-3xl font-bold text-brand-900">Verification link unavailable</h1><p className="mt-3 text-sm text-ink-soft">{state.error}</p><Button to="/resend-verification" className="mt-7">Request a new link</Button></>}
  </div></section>;
}
