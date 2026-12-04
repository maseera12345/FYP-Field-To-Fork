import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Leaf, Mail, MapPin, Phone, UserRound } from "lucide-react";
import Button from "../components/ui/Button";
import { Input, Select } from "../components/ui/FormFields";
import { useAuth } from "../context/AuthContext";

const roleOptions = [
  { value: "farmer", label: "Farmer — I want to sell crops" },
  { value: "buyer", label: "Buyer — I want to buy crops" },
];

export default function Register() {
  const { register, isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", role: "farmer", city: "", province: "", password: "", confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!authLoading && isAuthenticated) return <Navigate to={`/${user.role}`} replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        city: form.city.trim(),
        province: form.province.trim(),
        password: form.password,
      };
      await register(payload);
      navigate("/login", { replace: true, state: { message: "Account created successfully. Please sign in." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-surface-page px-4 py-10 sm:px-6 lg:py-12">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-line bg-white shadow-card lg:grid-cols-[0.78fr_1.22fr]">
        <aside className="relative hidden overflow-hidden bg-brand-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border-[40px] border-white/5" />
          <div className="relative">
            <div className="mb-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
              <Leaf className="h-6 w-6 text-harvest-500" />
            </div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-harvest-500">Join the community</p>
            <h1 className="max-w-sm font-display text-5xl leading-tight text-white">From the field, straight to you.</h1>
            <p className="mt-5 max-w-sm leading-7 text-white/70">
              Create your FieldToFork account and be part of a fairer way to grow, discover and trade fresh produce.
            </p>
          </div>
          <p className="relative text-sm text-white/55">One marketplace. Stronger connections. Fairer trade.</p>
        </aside>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mb-7 lg:hidden">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Leaf className="h-6 w-6" /></div>
            <p className="text-sm font-semibold text-brand-600">FieldToFork</p>
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-leaf-600">Get started</p>
          <h2 className="mt-2 font-heading text-3xl font-bold text-brand-900">Create your account</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">Register as a farmer or buyer. You can complete your profile later.</p>

          {error && <div role="alert" className="mt-5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Select label="I am joining as" name="role" value={form.role} onChange={update} options={roleOptions} />
            </div>
            <Input label="Full name" name="name" value={form.name} onChange={update} placeholder="Your full name" icon={UserRound} autoComplete="name" required />
            <Input label="Email address" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" icon={Mail} autoComplete="email" required />
            <Input label="Phone number" name="phone" type="tel" value={form.phone} onChange={update} placeholder="03XXXXXXXXX" icon={Phone} autoComplete="tel" />
            <Input label="City" name="city" value={form.city} onChange={update} placeholder="Your city" icon={MapPin} />
            <Input label="Province" name="province" value={form.province} onChange={update} placeholder="Your province" />
            <div className="relative">
              <Input label="Password" name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder="At least 8 characters" autoComplete="new-password" required />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[38px] rounded-md p-1.5 text-ink-muted hover:text-brand-700" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Input label="Confirm password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={update} placeholder="Re-enter password" autoComplete="new-password" required />
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full" size="lg" loading={submitting} rightIcon={ArrowRight}>Create account</Button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            Already have an account? <Link to="/login" className="font-bold text-brand-600 hover:text-brand-900">Sign in</Link>
          </p>
          <p className="mt-3 text-center text-xs leading-5 text-ink-muted">Admin accounts are created by the project administrator and cannot be registered here.</p>
        </div>
      </div>
    </section>
  );
}
