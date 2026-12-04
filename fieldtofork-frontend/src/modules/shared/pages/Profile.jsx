import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import { Input, Textarea } from "../../../components/ui/FormFields";
import PageHeader from "../../../components/dashboard/PageHeader";
import { useAuth } from "../../../context/AuthContext";
import { updateProfile } from "../services/shared.service";

// Works for farmer and buyer. Farmers also get farm details.
export default function Profile() {
  const { user, updateUser } = useAuth();
  const isFarmer = user.role === "farmer";
  const [form, setForm] = useState({
    name: user.name || "", phone: user.phone || "", city: user.address?.city || "", province: user.address?.province || "",
    line1: user.address?.line1 || "", farmName: "", farmSize: "", about: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setMessage(""); setError("");
    if (form.name.trim().length < 2) return setError("Please enter your name.");
    setSaving(true);
    try {
      // TODO: replace with apiRequest("/users/me", { method: "PATCH", body }) once the users module is built.
      await updateProfile(form);
      updateUser({ name: form.name.trim(), phone: form.phone.trim(), address: { ...user.address, city: form.city, province: form.province, line1: form.line1 } });
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Profile" description="Your contact details. The city is also used for weather alerts." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          {message && <p className="mb-4 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-600">{message}</p>}
          {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" name="name" value={form.name} onChange={update} />
            <Input label="Phone" name="phone" value={form.phone} onChange={update} />
            <Input label="City" name="city" value={form.city} onChange={update} />
            <Input label="Province" name="province" value={form.province} onChange={update} />
            <div className="sm:col-span-2"><Input label="Address" name="line1" value={form.line1} onChange={update} /></div>
            {isFarmer && (
              <>
                <Input label="Farm name" name="farmName" value={form.farmName} onChange={update} />
                <Input label="Farm size (acres)" name="farmSize" type="number" min="0" value={form.farmSize} onChange={update} />
                <div className="sm:col-span-2"><Textarea label="About your farm" name="about" value={form.about} onChange={update} rows={3} /></div>
              </>
            )}
            <div className="sm:col-span-2"><Button type="submit" loading={saving}>Save changes</Button></div>
          </form>
        </Card>
        <Card className="h-fit">
          <h2 className="text-lg font-bold text-brand-900">Account</h2>
          <p className="mt-3 text-sm text-ink-soft">{user.email}</p>
          <div className="mt-2 flex gap-2"><Badge tone="brand" className="capitalize">{user.role}</Badge><Badge tone={user.isEmailVerified ? "leaf" : "warning"}>{user.isEmailVerified ? "Email verified" : "Email not verified"}</Badge></div>
          <Button to="/account/change-password" variant="outline" size="sm" leftIcon={KeyRound} className="mt-5 w-full">Change password</Button>
        </Card>
      </div>
    </>
  );
}
