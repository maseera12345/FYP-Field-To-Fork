import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarRange, Check, Download, FileText, Loader2 } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Input } from "../../../components/ui/FormFields";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import StatusBadge from "../../../components/dashboard/StatusBadge";
import DataTable from "../components/DataTable";
import { useToast } from "../components/Toast";
import { useAsync } from "../../../hooks/useAsync";
import { fmtRs } from "../../../utils/format";
import { DAY, dayKey, fmtStamp, shortDay } from "../utils/time";
import { downloadFile, toCsv } from "../utils/csv";
import { generateReport, listReports } from "../services/admin.service";

const STEPS = ["Collecting users and listings", "Counting orders", "Adding disease detection requests", "Building the report"];
const presets = [
  { label: "Last 7 days", from: () => dayKey(Date.now() - 6 * DAY), to: () => dayKey(Date.now()) },
  { label: "Last 30 days", from: () => dayKey(Date.now() - 29 * DAY), to: () => dayKey(Date.now()) },
  { label: "This month", from: () => { const d = new Date(); return dayKey(new Date(d.getFullYear(), d.getMonth(), 1).getTime()); }, to: () => dayKey(Date.now()) },
];

function reportCsv(r) {
  const s = r.summary;
  return toCsv([
    ["FieldToFork activity report"], ["Period", `${r.from} to ${r.to}`], ["Generated", fmtStamp(r.generatedAt)], [],
    ["Summary"], ["New farmers", s.newFarmers], ["New buyers", s.newBuyers], ["Listings created", s.listingsCreated], ["Orders placed", s.orders],
    ...s.byStatus.map((b) => [`Orders ${b.status}`, b.value]), ["Completed order value (Rs)", s.completedValue], ["Disease detection requests", s.scans], ["Mandi price updates", s.priceUpdates], ["Admin actions", s.adminActions], [],
    ["Date", "New users", "Orders", "Order value (Rs)", "Disease scans"], ...r.daily.map((d) => [d.date, d.newUsers, d.orders, d.value, d.scans]),
  ]);
}
const download = (r) => downloadFile(`fieldtofork-report-${r.from}_to_${r.to}.csv`, reportCsv(r));

// UC-4.5 Generate report: choose a date range, build the report, download it.
export default function Reports() {
  const toast = useToast();
  const [from, setFrom] = useState(presets[1].from());
  const [to, setTo] = useState(presets[1].to());
  const [step, setStep] = useState(-1);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const history = useAsync(listReports, []);

  async function run() {
    setError(""); setReport(null);
    if (!from || !to) return setError("Choose both dates.");
    if (from > to) return setError("The start date must be before the end date.");
    try {
      for (let i = 0; i < STEPS.length; i++) { setStep(i); await new Promise((r) => setTimeout(r, 380)); }
      const r = await generateReport({ from, to });
      setReport(r); history.reload();
      toast.success("Report ready", r.isEmpty ? "There was no activity in this period." : "You can download it as a CSV file.");
    } catch (e) { setError(e.message); } finally { setStep(-1); }
  }

  const columns = [
    { key: "date", label: "Date", render: (d) => shortDay(d.date) },
    { key: "newUsers", label: "New users", align: "right" },
    { key: "orders", label: "Orders", align: "right" },
    { key: "value", label: "Order value", align: "right", render: (d) => fmtRs(d.value) },
    { key: "scans", label: "Disease scans", align: "right" },
  ];
  const s = report?.summary;

  return (
    <>
      <PageHeader title="Reports" description="Create an activity report for any period and download it for your records." />

      <Card className="mb-6">
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
          <Input label="From" type="date" max={dayKey(Date.now())} value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" max={dayKey(Date.now())} value={to} onChange={(e) => setTo(e.target.value)} />
          <Button onClick={run} loading={step >= 0} leftIcon={FileText}>Generate report</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CalendarRange className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          {presets.map((p) => <button key={p.label} type="button" onClick={() => { setFrom(p.from()); setTo(p.to()); }} className="rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-ink-soft transition hover:border-brand-600 hover:text-brand-700">{p.label}</button>)}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <AnimatePresence>
          {step >= 0 && (
            <motion.ol initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-2 overflow-hidden" aria-live="polite">
              {STEPS.map((t, i) => (
                <li key={t} className={`flex items-center gap-2 text-sm ${i <= step ? "text-ink" : "text-ink-muted"}`}>
                  {i < step ? <Check className="h-4 w-4 text-leaf-600" /> : i === step ? <Loader2 className="h-4 w-4 animate-spin text-brand-600" /> : <span className="h-4 w-4 rounded-full border border-line-strong" />}{t}
                </li>))}
            </motion.ol>
          )}
        </AnimatePresence>
      </Card>

      <AnimatePresence mode="wait">
        {report && (report.isEmpty ? (
          <motion.div key="empty" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><EmptyState icon={FileText} title="No activity in this period" description={`Nothing happened between ${report.from} and ${report.to}. Try a wider date range.`} /></motion.div>
        ) : (
          <motion.div key={report.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
            <Card>
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="font-heading text-xl font-bold text-brand-900">Activity report</h2><p className="text-sm text-ink-soft">{report.from} to {report.to}. Generated {fmtStamp(report.generatedAt)}.</p></div>
                <Button size="sm" leftIcon={Download} onClick={() => download(report)}>Download CSV</Button>
              </div>
              <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[["New farmers", s.newFarmers], ["New buyers", s.newBuyers], ["Listings created", s.listingsCreated], ["Orders placed", s.orders], ["Completed value", fmtRs(s.completedValue)], ["Disease scans", s.scans], ["Mandi price updates", s.priceUpdates], ["Admin actions", s.adminActions]].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-surface-page p-4"><dt className="text-xs text-ink-muted">{k}</dt><dd className="mt-1 font-display text-2xl font-semibold text-brand-900">{v}</dd></div>))}
              </dl>
              <div className="mt-5 flex flex-wrap gap-2">{s.byStatus.filter((b) => b.value > 0).map((b) => <span key={b.status} className="flex items-center gap-1.5 text-sm text-ink-soft"><StatusBadge status={b.status} />{b.value}</span>)}</div>
            </Card>
            <div><h3 className="mb-3 font-heading text-lg font-bold text-brand-900">Day by day</h3><DataTable columns={columns} rows={[...report.daily].reverse()} rowKey="date" pageSize={10} minWidth={560} /></div>
          </motion.div>
        ))}
      </AnimatePresence>

      {history.data?.length > 0 && (
        <Card className="mt-6">
          <h2 className="mb-3 font-heading text-lg font-bold text-brand-900">Reports from this session</h2>
          <ul className="divide-y divide-line">
            {history.data.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span><span className="font-semibold text-ink">{r.from} to {r.to}</span> <span className="text-ink-muted">generated {fmtStamp(r.generatedAt)}</span></span>
                <span className="flex gap-2"><Button size="sm" variant="ghost" onClick={() => setReport(r)}>View</Button><Button size="sm" variant="outline" leftIcon={Download} onClick={() => download(r)}>CSV</Button></span>
              </li>))}
          </ul>
        </Card>
      )}
    </>
  );
}
