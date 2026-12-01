import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle, Camera, CheckCircle2, ChevronRight, FlaskConical, History, Image as ImageIcon, Leaf, Lightbulb, ScanLine,
  Sparkles, Sprout, Sun, Trash2, UploadCloud, X,
} from "lucide-react";
import Container from "../components/layout/Container";
import PageHero from "../components/layout/PageHero";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Reveal from "../components/ui/Reveal";
import { Select } from "../components/ui/FormFields";
import { detectDisease } from "../services/diseaseApi";
import { SUPPORTED_CROPS, getDisease } from "../data/diseases";
import { useScanHistory } from "../hooks/useScanHistory";
import { ACCEPTED, MAX_MB, createDemoLeaf, formatSize, makeThumbnail, validateImage } from "../utils/imageTools";
import { cn } from "../utils/cn";

const severityTone = { None: "leaf", Mild: "leaf", Moderate: "warning", Severe: "danger" };
const stages = ["Checking image quality", "Extracting leaf features with MobileNetV2", "Matching known crop diseases"];
const tips = [
  { icon: Sun, title: "Use natural light", text: "Take the photo in daylight, without flash or strong shadows." },
  { icon: Leaf, title: "One leaf, close up", text: "Fill the frame with a single affected leaf and keep it in focus." },
  { icon: ImageIcon, title: "Plain background", text: "Hold the leaf against soil or your palm so it stands out." },
];
const cropOptions = [{ value: "auto", label: "Not sure (auto-detect)" }, ...SUPPORTED_CROPS.map((c) => ({ value: c, label: c }))];

/* ------------------------------ pieces ------------------------------ */
function ConfidenceRing({ value }) {
  const r = 50, c = 2 * Math.PI * r;
  return (
    <div className="relative h-32 w-32 shrink-0" role="img" aria-label={`Confidence ${value} percent`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#F2EFE7" strokeWidth="11" />
        <motion.circle cx="60" cy="60" r={r} fill="none" stroke="#0E5A52" strokeWidth="11" strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1, ease: "easeOut" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="tabular font-heading text-3xl font-extrabold text-brand-900">{value}%</span>
        <span className="text-xs text-ink-muted">confidence</span>
      </div>
    </div>
  );
}

function ScanOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-brand-900/25" />
      <motion.div className="absolute inset-x-0 h-1 bg-harvest-500 shadow-[0_0_18px_4px_rgba(242,169,59,0.7)]" initial={{ top: "4%" }} animate={{ top: "94%" }} transition={{ duration: 1.1, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }} />
      {["start-3 top-3 border-s-2 border-t-2 rounded-ss-lg", "end-3 top-3 border-e-2 border-t-2 rounded-se-lg", "start-3 bottom-3 border-s-2 border-b-2 rounded-es-lg", "end-3 bottom-3 border-e-2 border-b-2 rounded-ee-lg"].map((c) => (
        <span key={c} className={cn("absolute h-7 w-7 border-harvest-500", c)} />
      ))}
    </div>
  );
}

function ResultPanel({ scan, onReset }) {
  const disease = getDisease(scan.diseaseId);
  const [tab, setTab] = useState("overview");
  const [mode, setMode] = useState("organic");
  const healthy = disease.severity === "None";
  const tabs = [["overview", "Overview"], ["treatment", "Treatment"], ["prevention", "Prevention"]];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand" icon={Sprout}>{disease.crop}</Badge>
        <Badge tone={severityTone[disease.severity]}>{healthy ? "Healthy" : `${disease.severity} severity`}</Badge>
        {scan.simulated && <Badge tone="neutral" icon={FlaskConical}>Demo result</Badge>}
      </div>
      <h2 className="mt-3 text-3xl font-extrabold">{disease.name}</h2>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
        <ConfidenceRing value={scan.confidence} />
        <div className="flex-1">
          <p className="mb-3 text-sm font-semibold text-brand-900">Top predictions</p>
          <ul className="space-y-3">
            {scan.predictions.map((p, i) => (
              <li key={p.id}>
                <div className="mb-1 flex justify-between text-sm"><span className={i === 0 ? "font-semibold text-brand-900" : "text-ink-soft"}>{p.name}</span><span className="tabular font-semibold">{p.confidence}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-alt"><motion.div className={cn("h-full rounded-full", i === 0 ? "bg-brand-600" : "bg-line-strong")} initial={{ width: 0 }} animate={{ width: `${p.confidence}%` }} transition={{ duration: 0.8, delay: 0.15 * i }} /></div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 inline-flex rounded-xl bg-surface-alt p-1" role="tablist" aria-label="Result details">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cn("rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600", tab === k ? "bg-brand-600 text-white shadow-card" : "text-ink-soft hover:text-brand-700")}>{label}</button>
        ))}
      </div>

      <div className="mt-5 min-h-[190px]" role="tabpanel">
        {tab === "overview" && (
          <div className="space-y-4">
            <p className="leading-relaxed text-ink-soft">{disease.cause}</p>
            <div><p className="mb-2 font-bold text-brand-900">What to look for</p>
              <ul className="space-y-2">{disease.symptoms.map((s) => <li key={s} className="flex gap-2.5 text-ink-soft"><ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-harvest-600 rtl:rotate-180" aria-hidden="true" />{s}</li>)}</ul></div>
          </div>
        )}
        {tab === "treatment" && (
          healthy ? (
            <p className="flex items-start gap-2.5 rounded-2xl bg-leaf-50 p-4 text-[#2F6B25]"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />No treatment needed. Keep monitoring your crop and follow the prevention tips.</p>
          ) : (
            <div>
              <div className="mb-4 inline-flex rounded-lg border border-line p-0.5 text-sm" role="group" aria-label="Treatment type">
                {[["organic", "Organic and cultural"], ["chemical", "Chemical"]].map(([k, label]) => (
                  <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={cn("rounded-md px-3 py-1.5 font-medium transition", mode === k ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:text-brand-700")}>{label}</button>
                ))}
              </div>
              <ol className="space-y-3">
                {disease[mode].map((s, i) => (
                  <li key={s} className="flex gap-3 text-ink-soft"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-harvest-50 text-xs font-bold text-harvest-600">{i + 1}</span>{s}</li>
                ))}
              </ol>
              {mode === "chemical" && <p className="mt-4 flex gap-2 rounded-xl bg-[#FFF4D6] p-3 text-sm text-[#7A5A00]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />Always read the product label, wear protective gear and ask your agriculture extension officer about approved products.</p>}
            </div>
          )
        )}
        {tab === "prevention" && (
          <ul className="space-y-3">{disease.prevention.map((s) => <li key={s} className="flex gap-2.5 text-ink-soft"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-leaf-500" aria-hidden="true" />{s}</li>)}</ul>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <Button onClick={onReset} leftIcon={ScanLine}>Scan another leaf</Button>
        <Button to="/contact?topic=ai" variant="outline">Ask an expert</Button>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-ink-muted">
        {scan.simulated ? "This is a demonstration result until the trained model is connected. " : ""}
        AI results are guidance, not a laboratory diagnosis. For serious outbreaks, confirm with an agriculture extension officer.
      </p>
    </motion.div>
  );
}

/* -------------------------------- page -------------------------------- */
export default function DiseaseDetection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [crop, setCrop] = useState("auto");
  const [phase, setPhase] = useState("idle"); // idle | scanning | done | error
  const [stage, setStage] = useState(0);
  const [scan, setScan] = useState(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);
  const cameraRef = useRef(null);
  const history = useScanHistory();

  useEffect(() => {
    if (!file) { setPreview(""); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (phase !== "scanning") return undefined;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, stages.length - 1)), 900);
    return () => clearInterval(t);
  }, [phase]);

  const pick = useCallback((f) => {
    const msg = validateImage(f);
    if (msg) { setError(msg); return; }
    setError(""); setScan(null); setPhase("idle"); setFile(f);
  }, []);

  const onDrop = (e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); };
  const reset = () => { setFile(null); setScan(null); setPhase("idle"); setError(""); if (inputRef.current) inputRef.current.value = ""; if (cameraRef.current) cameraRef.current.value = ""; };
  const useDemo = async () => pick(await createDemoLeaf());

  const analyse = async () => {
    setPhase("scanning"); setError("");
    try {
      const result = await detectDisease(file, { crop });
      const thumb = await makeThumbnail(file);
      setScan(result);
      setPhase("done");
      history.add({ ...result, thumb });
    } catch {
      setPhase("error");
      setError("We could not analyse this photo. Please try again.");
    }
  };

  const openFromHistory = (entry) => { setFile(null); setScan(entry); setPhase("done"); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <>
      <PageHero icon={ScanLine} label="AI crop doctor" title="Spot crop disease before it spreads."
        subtitle="Upload a photo of a leaf. Our deep-learning model suggests the likely disease, how sure it is, and what to do next.">
        <ul className="mt-6 flex flex-wrap gap-2 text-sm text-[#CFE3DF]">
          {["MobileNetV2 model", "Results in seconds", `${SUPPORTED_CROPS.length} crops supported`].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1"><Sparkles className="h-3.5 w-3.5 text-harvest-500" aria-hidden="true" />{t}</li>
          ))}
        </ul>
      </PageHero>

      <Container className="relative -mt-14 pb-16">
        <div className="grid gap-6 lg:grid-cols-[5fr_7fr]">
          {/* UPLOAD */}
          <Card padding="p-5 sm:p-6" className="self-start shadow-lift">
            <h2 className="text-lg font-bold">1. Add a leaf photo</h2>

            {!file ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                className={cn("mt-4 flex flex-col items-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition", drag ? "border-brand-600 bg-brand-50" : "border-line-strong bg-surface-alt")}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-600 shadow-card"><UploadCloud className="h-7 w-7" aria-hidden="true" /></span>
                <p className="mt-4 font-semibold text-brand-900">Drag a photo here</p>
                <p className="text-sm text-ink-muted">JPG, PNG or WEBP, up to {MAX_MB} MB</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Button onClick={() => inputRef.current?.click()} leftIcon={ImageIcon}>Choose photo</Button>
                  <Button variant="outline" onClick={() => cameraRef.current?.click()} leftIcon={Camera}>Take photo</Button>
                </div>
                <button type="button" onClick={useDemo} className="mt-5 text-sm font-semibold text-brand-600 underline-offset-4 hover:underline">No photo handy? Try a demo leaf</button>
              </div>
            ) : (
              <div className="mt-4">
                <div className="relative overflow-hidden rounded-2xl bg-brand-900">
                  <img src={preview} alt="Your leaf" className="aspect-[4/3] w-full object-cover" />
                  {phase === "scanning" && <ScanOverlay />}
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <p className="min-w-0 truncate text-ink-soft"><span className="font-semibold text-brand-900">{file.name}</span> · {formatSize(file.size)}</p>
                  {phase !== "scanning" && <button type="button" onClick={reset} className="inline-flex shrink-0 items-center gap-1 text-ink-soft hover:text-danger"><X className="h-4 w-4" aria-hidden="true" />Remove</button>}
                </div>
                <div className="mt-5"><Select label="Crop type" value={crop} onChange={(e) => setCrop(e.target.value)} options={cropOptions} disabled={phase === "scanning"} hint="Choosing the crop improves accuracy." /></div>
                <Button size="lg" className="mt-5 w-full" onClick={analyse} loading={phase === "scanning"} leftIcon={ScanLine} disabled={phase === "done"}>
                  {phase === "scanning" ? "Analysing..." : phase === "done" ? "Analysis complete" : "Detect disease"}
                </Button>
              </div>
            )}

            <input ref={inputRef} type="file" accept={ACCEPTED.join(",")} className="sr-only" aria-label="Choose a leaf photo" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Take a leaf photo" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
            {error && <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-[#FBE9E9] p-3 text-sm text-[#A32D2D]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{error}</p>}
          </Card>

          {/* RESULT */}
          <Card padding="p-5 sm:p-8" className="shadow-lift" aria-live="polite">
            <h2 className="mb-5 text-lg font-bold">2. Your result</h2>
            <AnimatePresence mode="wait">
              {phase === "scanning" ? (
                <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-6" role="status">
                  <p className="font-semibold text-brand-900">Analysing your leaf...</p>
                  <ul className="mt-5 space-y-4">
                    {stages.map((s, i) => (
                      <li key={s} className={cn("flex items-center gap-3 transition-opacity", i > stage && "opacity-40")}>
                        <span className={cn("flex h-7 w-7 items-center justify-center rounded-full", i < stage ? "bg-leaf-500 text-white" : "bg-brand-50 text-brand-600")}>
                          {i < stage ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <span className={cn("h-2.5 w-2.5 rounded-full bg-brand-600", i === stage && "animate-pulse")} />}
                        </span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ) : phase === "done" && scan ? (
                <ResultPanel key={scan.id} scan={scan} onReset={reset} />
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-6">
                  <p className="max-w-md text-ink-soft">Your diagnosis will appear here with the disease name, a confidence score, and treatment and prevention steps.</p>
                  <ol className="mt-6 space-y-4">
                    {["Add a clear photo of one affected leaf", "Pick the crop (or let the AI decide)", "Press Detect disease and read the advice"].map((s, i) => (
                      <li key={s} className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-harvest-50 text-sm font-bold text-harvest-600">{i + 1}</span>{s}</li>
                    ))}
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </div>

        {/* TIPS */}
        <section className="mt-14" aria-labelledby="tips">
          <Reveal><h2 id="tips" className="flex items-center gap-2 font-heading text-2xl font-extrabold sm:text-3xl"><Lightbulb className="h-6 w-6 text-harvest-600" aria-hidden="true" /> Tips for a better result</h2></Reveal>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tips.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.06}>
                <div className="card h-full p-5"><span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><t.icon className="h-5 w-5" aria-hidden="true" /></span>
                  <h3 className="font-bold">{t.title}</h3><p className="mt-1 text-sm text-ink-soft">{t.text}</p></div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-soft"><span className="font-semibold text-brand-900">Supported crops: </span>{SUPPORTED_CROPS.join(", ")}.</p>
        </section>

        {/* HISTORY */}
        <section className="mt-14" aria-labelledby="history">
          <div className="flex items-center justify-between gap-3">
            <h2 id="history" className="flex items-center gap-2 font-heading text-2xl font-extrabold sm:text-3xl"><History className="h-6 w-6 text-brand-600" aria-hidden="true" /> Recent scans</h2>
            {history.items.length > 0 && <button type="button" onClick={history.clear} className="text-sm font-medium text-ink-soft hover:text-danger">Clear all</button>}
          </div>
          {history.items.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-surface-alt p-6 text-ink-soft">No scans yet. Your last scans will be saved here on this device.</p>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {history.items.map((h) => {
                const d = getDisease(h.diseaseId);
                return (
                  <li key={h.id} className="card flex items-center gap-3 p-3">
                    {h.thumb ? <img src={h.thumb} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" /> : <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Leaf className="h-6 w-6" aria-hidden="true" /></span>}
                    <button type="button" onClick={() => openFromHistory(h)} className="min-w-0 flex-1 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                      <p className="truncate font-semibold text-brand-900">{d.name}</p>
                      <p className="text-xs text-ink-muted">{d.crop} · {h.confidence}% · {new Date(h.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
                    </button>
                    <button type="button" onClick={() => history.remove(h.id)} aria-label={`Delete scan of ${d.crop}`} className="rounded-lg p-2 text-ink-muted hover:bg-[#FBE9E9] hover:text-danger"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="mt-14 rounded-xl2 bg-harvest-50 p-6 text-center ring-1 ring-harvest-500/30 sm:p-8">
          <h2 className="font-heading text-2xl font-extrabold">Found a problem? Sell or buy with confidence.</h2>
          <p className="mx-auto mt-2 max-w-xl text-ink-soft">Check today's mandi rates and list your healthy harvest directly to buyers.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3"><Button to="/mandi-prices">View mandi prices</Button><Button to="/marketplace" variant="outline">Browse the marketplace</Button></div>
        </div>
      </Container>
    </>
  );
}
