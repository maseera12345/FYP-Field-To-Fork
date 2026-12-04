import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/FormFields";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!authLoading && isAuthenticated) return <Navigate to={`/${user.role}`} replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: form.email.trim(), password: form.password });
      const requestedPath = location.state?.from?.pathname;
      const destination = requestedPath?.startsWith(`/${loggedInUser.role}/`)
        ? requestedPath
        : `/${loggedInUser.role}`;
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-line bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden min-h-[650px] overflow-hidden bg-brand-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border-[40px] border-white/5" />
          <div className="absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-leaf-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-12 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
              <Leaf className="h-6 w-6 text-harvest-500" />
            </div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-harvest-500">Welcome back</p>
            <h1 className="max-w-md font-display text-5xl leading-tight text-white">Good things grow when we connect.</h1>
            <p className="mt-5 max-w-sm leading-7 text-white/70">
              Sign in to manage your crops, discover fresh produce and trade directly with the people who grow it.
            </p>
          </div>
          <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <ShieldCheck className="h-6 w-6 shrink-0 text-harvest-500" />
            <p className="text-sm leading-6 text-white/75">A direct, transparent marketplace for Pakistan’s farming community.</p>
          </div>
        </aside>

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Leaf className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-brand-600">FieldToFork</p>
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-leaf-600">Your account</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-brand-900">Sign in to FieldToFork</h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">Enter your account details to continue to your workspace.</p>

            {error && <div role="alert" className="mt-6 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{error}</div>}
            {!error && location.state?.message && <div className="mt-6 rounded-xl bg-leaf-50 px-4 py-3 text-sm text-leaf-600">{location.state.message}</div>}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <Input
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update}
                icon={Mail}
                required
              />
              <div>
                <div className="relative">
                  <Input
                    label="Password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={update}
                    icon={LockKeyhole}
                    required
                  />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[38px] rounded-md p-1.5 text-ink-muted hover:text-brand-700" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-2 text-right">
                  <Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:text-brand-900">Forgot password?</Link>
                </div>
              </div>
              <Button type="submit" className="w-full" size="lg" loading={submitting} rightIcon={ArrowRight}>
                Sign in
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-ink-soft">
              Don’t have an account?{" "}
              <Link to="/register" className="font-bold text-brand-600 hover:text-brand-900">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
