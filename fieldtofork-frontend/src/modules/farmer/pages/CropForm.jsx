import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Input, Select, Textarea } from "../../../components/ui/FormFields";
import { PageLoader } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import { getCrop, saveCrop } from "../services/farmer.service";

const categories = ["wheat", "rice", "cotton", "maize", "vegetables", "fruits", "other"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));
const units = ["kg", "maund", "ton", "dozen"].map((v) => ({ value: v, label: v }));
const empty = { name: "", category: "wheat", pricePerUnit: "", unit: "maund", quantityAvailable: "", location: "", harvestDate: "", description: "", images: [] };
const MAX_IMAGES = 4;
const MAX_MB = 5;

export default function CropForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (!editing) return;
    getCrop(id).then(setForm).catch((e) => setServerError(e.message)).finally(() => setLoading(false));
  }, [id, editing]);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function addImages(e) {
    const files = Array.from(e.target.files || []);
    const valid = files.filter((f) => f.type.startsWith("image/") && f.size <= MAX_MB * 1024 * 1024);
    if (valid.length !== files.length) setErrors((x) => ({ ...x, images: `Only images up to ${MAX_MB} MB are allowed.` }));
    else setErrors((x) => ({ ...x, images: undefined }));
    // Mock mode keeps a preview URL; with the real API you will send the File objects via FormData.
    const next = valid.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setForm((f) => ({ ...f, images: [...f.images, ...next].slice(0, MAX_IMAGES) }));
    e.target.value = "";
  }
  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter the crop name.";
    if (!(Number(form.pricePerUnit) > 0)) e.pricePerUnit = "Enter a price greater than 0.";
    if (!(Number(form.quantityAvailable) >= 0) || form.quantityAvailable === "") e.quantityAvailable = "Enter the available quantity.";
    if (!form.location.trim()) e.location = "Enter the location.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev) {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setSaving(true);
    try {
      await saveCrop(
        { ...form, name: form.name.trim(), pricePerUnit: Number(form.pricePerUnit), quantityAvailable: Number(form.quantityAvailable), status: Number(form.quantityAvailable) === 0 ? "out_of_stock" : form.status || "active" },
        id
      );
      navigate("/farmer/crops");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader />;

  return (
    <>
      <PageHeader title={editing ? "Edit crop" : "Add crop"} description="Buyers will see these details in the marketplace." />
      <Card className="max-w-3xl">
        {serverError && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{serverError}</p>}
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2"><Input label="Crop name" name="name" value={form.name} onChange={update} error={errors.name} placeholder="e.g. Basmati Rice" /></div>
          <Select label="Category" name="category" value={form.category} onChange={update} options={categories} />
          <Input label="Location" name="location" value={form.location} onChange={update} error={errors.location} placeholder="City, Province" />
          <Input label="Price per unit (Rs)" name="pricePerUnit" type="number" min="0" value={form.pricePerUnit} onChange={update} error={errors.pricePerUnit} />
          <Select label="Unit" name="unit" value={form.unit} onChange={update} options={units} />
          <Input label="Available quantity" name="quantityAvailable" type="number" min="0" value={form.quantityAvailable} onChange={update} error={errors.quantityAvailable} />
          <Input label="Harvest date" name="harvestDate" type="date" value={form.harvestDate} onChange={update} />
          <div className="sm:col-span-2"><Textarea label="Description" name="description" value={form.description} onChange={update} placeholder="Quality, variety, moisture, packing..." /></div>

          <div className="sm:col-span-2">
            <p className="mb-1.5 text-sm font-medium text-ink">Photos <span className="text-ink-muted">(up to {MAX_IMAGES})</span></p>
            <div className="flex flex-wrap gap-3">
              {form.images.map((img, i) => (
                <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl border border-line">
                  {img.url && <img src={img.url} alt="" className="h-full w-full object-cover" />}
                  <button type="button" onClick={() => removeImage(i)} className="absolute end-1 top-1 rounded-full bg-white/90 p-1" aria-label="Remove photo"><X className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              {form.images.length < MAX_IMAGES && (
                <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line-strong text-xs text-ink-muted hover:border-brand-600 hover:text-brand-600">
                  <ImagePlus className="h-5 w-5" /> Add
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={addImages} />
                </label>
              )}
            </div>
            {errors.images && <p role="alert" className="mt-1.5 text-sm text-danger">{errors.images}</p>}
          </div>

          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" loading={saving}>{editing ? "Save changes" : "Publish listing"}</Button>
            <Button variant="ghost" onClick={() => navigate("/farmer/crops")}>Cancel</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
