import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Download, FileUp, LineChart as PriceIcon, Pencil, PlusCircle, Search, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Badge from "../../../components/ui/Badge";
import { Input, Select } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import ConfirmDialog from "../../../components/dashboard/ConfirmDialog";
import DataTable from "../components/DataTable";
import { useToast } from "../components/Toast";
import { useAsync } from "../../../hooks/useAsync";
import { MANDI_CROPS, MARKETS } from "../../../mocks/adminStore";
import { fmtRs } from "../../../utils/format";
import { dayKey, DAY } from "../utils/time";
import { downloadFile, parseCsv, toCsv } from "../utils/csv";
import { deleteMandiPrice, importMandiPrices, listMandiPrices, saveMandiPrice, validateMandiCsv } from "../services/admin.service";

const cropOptions = MANDI_CROPS.map((c) => ({ value: c.name, label: c.name }));
const marketOptions = MARKETS.map((m) => ({ value: m, label: m }));
const today = () => dayKey(Date.now());
const empty = () => ({ crop: "", market: "", date: today(), price: "" });

// UC-4.3 Manage mandi price data: add, update, delete or upload a CSV. Invalid files are rejected with row errors.
export default function MandiPrices() {
  const toast = useToast();
  const [params] = useSearchParams();
  const { data, loading, error, reload } = useAsync(listMandiPrices, []);
  const [q, setQ] = useState("");
  const [crop, setCrop] = useState("");
  const [market, setMarket] = useState("");
  const [stale, setStale] = useState(params.get("filter") === "stale");
  const [form, setForm] = useState(null); // { id?, ...fields }
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [upload, setUpload] = useState(null); // { name, valid, errors }
  const [dragging, setDragging] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const fileRef = useRef(null);

  const staleBefore = dayKey(Date.now() - 2 * DAY);
  const rows = useMemo(() => (data || []).filter((m) => (!crop || m.crop === crop) && (!market || m.market === market) && (!stale || m.date < staleBefore) && (!q || `${m.crop} ${m.market}`.toLowerCase().includes(q.toLowerCase()))), [data, crop, market, stale, q, staleBefore]);

  async function submit() {
    setSaving(true); setFormError("");
    try {
      await saveMandiPrice(form, form.id);
      toast.success(form.id ? "Price updated" : "Price added", "Active price alerts were evaluated.");
      setForm(null); reload();
    } catch (e) { setFormError(e.message); } finally { setSaving(false); }
  }

  async function readFile(file) {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) return setUpload({ name: file.name, valid: [], errors: [{ row: 0, message: "Only .csv files are accepted." }] });
    if (file.size > 1024 * 1024) return setUpload({ name: file.name, valid: [], errors: [{ row: 0, message: "The file is larger than 1 MB." }] });
    const rowsCsv = parseCsv(await file.text());
    setUpload({ name: file.name, ...validateMandiCsv(rowsCsv) });
  }

  async function confirmImport() {
    setSaving(true);
    try {
      const r = await importMandiPrices(upload.valid);
      toast.success("Prices imported", `${r.added} added, ${r.updated} updated. Active price alerts were evaluated.`);
      setUploadOpen(false); setUpload(null); reload();
    } catch (e) { toast.error("Import failed", e.message); } finally { setSaving(false); }
  }

  async function confirmDelete() {
    try { await deleteMandiPrice(toDelete.id); toast.success("Price deleted"); } catch (e) { toast.error("Could not delete", e.message); }
    setToDelete(null); reload();
  }

  const template = () => downloadFile("mandi-prices-template.csv", toCsv([["crop", "market", "date", "price"], ["Wheat", "Lahore", today(), 3950], ["Tomato", "Multan", today(), 118]]));

  const columns = [
    { key: "crop", label: "Crop", sortValue: (m) => m.crop, render: (m) => <div><p className="font-semibold text-ink">{m.crop}</p><p className="text-xs text-ink-muted">per {m.unit}</p></div> },
    { key: "market", label: "Market", sortValue: (m) => m.market, render: (m) => <span className="text-ink-soft">{m.market}</span> },
    { key: "price", label: "Price", sortValue: (m) => m.price, render: (m) => <span className="font-semibold text-ink">{fmtRs(m.price)}</span> },
    { key: "change", label: "Change", sortValue: (m) => m.price - m.previousPrice, render: (m) => {
      const d = m.previousPrice ? ((m.price - m.previousPrice) / m.previousPrice) * 100 : 0;
      if (Math.abs(d) < 0.5) return <span className="text-xs text-ink-muted">No change</span>;
      return <span className={`inline-flex items-center gap-1 text-sm font-medium ${d > 0 ? "text-leaf-600" : "text-danger"}`}>{d > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}{Math.abs(d).toFixed(1)}%</span>;
    } },
    { key: "date", label: "Price date", sortValue: (m) => m.date, render: (m) => <span className={m.date < staleBefore ? "font-medium text-harvest-600" : "text-ink-soft"}>{m.date}{m.date < staleBefore && " (old)"}</span> },
    { key: "updatedBy", label: "Updated by", render: (m) => <span className="text-ink-soft">{m.updatedBy}</span> },
    { key: "actions", label: "", sortable: false, align: "right", render: (m) => (
      <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => { setFormError(""); setForm({ id: m.id, crop: m.crop, market: m.market, date: m.date, price: m.price }); }} className="rounded-lg p-2 text-ink-soft hover:bg-brand-50" aria-label={`Edit ${m.crop} in ${m.market}`}><Pencil className="h-4 w-4" /></button>
        <button type="button" onClick={() => setToDelete(m)} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label={`Delete ${m.crop} in ${m.market}`}><Trash2 className="h-4 w-4" /></button>
      </div>) },
  ];

  return (
    <>
      <PageHeader title="Mandi prices" description="Keep the price feed accurate. Farmers and buyers see these prices and price alerts are checked every time you save."
        actions={<><Button size="sm" variant="outline" leftIcon={FileUp} onClick={() => { setUpload(null); setUploadOpen(true); }}>Upload CSV</Button><Button size="sm" leftIcon={PlusCircle} onClick={() => { setFormError(""); setForm(empty()); }}>Add price</Button></>} />
      {error && <p role="alert" className="mb-4 rounded-xl bg-danger/5 p-3 text-sm text-danger">{error}</p>}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2"><Input placeholder="Search crop or market" aria-label="Search prices" value={q} onChange={(e) => setQ(e.target.value)} icon={Search} /></div>
        <Select aria-label="Crop" value={crop} onChange={(e) => setCrop(e.target.value)} options={cropOptions} placeholder="All crops" />
        <Select aria-label="Market" value={market} onChange={(e) => setMarket(e.target.value)} options={marketOptions} placeholder="All markets" />
        <label className="flex items-center gap-2 rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink-soft"><input type="checkbox" className="accent-brand-600" checked={stale} onChange={(e) => setStale(e.target.checked)} />Only old prices</label>
      </div>

      {loading && !data ? <Skeleton className="h-96" /> : (
        <DataTable columns={columns} rows={rows} pageSize={12} minWidth={860} empty={<EmptyState icon={PriceIcon} title="No prices found" description="Add a price or change the filters." />} />
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "Update price" : "Add a price"}
        footer={<><Button variant="ghost" size="sm" onClick={() => setForm(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={submit}>{form?.id ? "Save changes" : "Add price"}</Button></>}>
        {form && (
          <div className="grid gap-4 sm:grid-cols-2">
            {formError && <p role="alert" className="rounded-xl bg-danger/5 p-3 text-sm text-danger sm:col-span-2">{formError}</p>}
            <Select label="Crop" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} options={cropOptions} placeholder="Choose a crop" />
            <Select label="Market" value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })} options={marketOptions} placeholder="Choose a market" />
            <Input label="Date" type="date" max={today()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input label={`Price (Rs per ${MANDI_CROPS.find((c) => c.name === form.crop)?.unit || "unit"})`} type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
        )}
      </Modal>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload prices from CSV" size="lg"
        footer={<><Button variant="ghost" size="sm" onClick={() => setUploadOpen(false)}>Close</Button>{upload?.valid.length > 0 && upload.errors.length === 0 && <Button size="sm" loading={saving} onClick={confirmImport}>Import {upload.valid.length} prices</Button>}</>}>
        <div className="space-y-4">
          <p className="text-sm text-ink-soft">The file needs the columns <strong>crop, market, date, price</strong>. If any row is invalid the whole file is rejected, so nothing is half-saved.</p>
          <button type="button" onClick={template} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600"><Download className="h-4 w-4" />Download a template</button>
          <motion.label onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); readFile(e.dataTransfer.files[0]); }}
            animate={{ scale: dragging ? 1.015 : 1 }} className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${dragging ? "border-brand-600 bg-brand-50" : "border-line-strong hover:border-brand-600"}`}>
            <FileUp className="h-8 w-8 text-brand-600" aria-hidden="true" />
            <span className="text-sm font-semibold text-ink">{upload ? upload.name : "Drop a CSV file here or click to choose"}</span>
            <span className="text-xs text-ink-muted">CSV only, up to 1 MB</span>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { readFile(e.target.files[0]); e.target.value = ""; }} />
          </motion.label>
          <AnimatePresence mode="wait">
            {upload && (upload.errors.length > 0 ? (
              <motion.div key="bad" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="rounded-2xl bg-[#FBE9E9] p-4">
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#7A1F1F]"><AlertCircle className="h-4 w-4" />File rejected: {upload.errors.length} problem{upload.errors.length > 1 ? "s" : ""} found</p>
                <ul className="max-h-40 space-y-1 overflow-y-auto text-sm text-[#7A1F1F]">{upload.errors.map((e, i) => <li key={i}>{e.row ? `Row ${e.row}: ` : ""}{e.message}</li>)}</ul>
              </motion.div>
            ) : (
              <motion.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 rounded-2xl bg-leaf-50 p-4 text-sm font-semibold text-leaf-600"><CheckCircle2 className="h-4 w-4" />All {upload.valid.length} rows are valid and ready to import.</motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Modal>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={confirmDelete} danger confirmLabel="Delete price" title="Delete this price?" message={toDelete ? `${toDelete.crop} in ${toDelete.market} (${toDelete.date}) will be removed from the price feed.` : ""} />
    </>
  );
}
