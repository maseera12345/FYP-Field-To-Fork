import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle, CalendarDays, CheckCircle2, ChevronDown, CloudSun, Droplets, MapPin, RefreshCw, Sprout, Sunrise, Sunset,
  Sun, Thermometer, Umbrella, Wind, XCircle,
} from "lucide-react";
import Container from "../components/layout/Container";
import PageHero from "../components/layout/PageHero";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Loader";
import { HourlyChart } from "../components/charts/WeatherCharts";
import { CITIES } from "../data/cities";
import { useWeather } from "../hooks/useWeather";
import { describeWeather } from "../utils/weatherCodes";
import { adviceForDay, alertsFor, currentSeason } from "../utils/farmAdvice";
import { cn } from "../utils/cn";

const statusStyle = {
  good: { icon: CheckCircle2, chip: "bg-leaf-50 text-[#2F6B25]", label: "Good" },
  caution: { icon: AlertTriangle, chip: "bg-[#FFF4D6] text-[#7A5A00]", label: "Caution" },
  avoid: { icon: XCircle, chip: "bg-[#FBE9E9] text-[#A32D2D]", label: "Avoid" },
};
const alertTone = { danger: "bg-[#FBE9E9] text-[#A32D2D]", warning: "bg-[#FFF4D6] text-[#7A5A00]", info: "bg-[#E4F0FB] text-[#1D5A9A]" };

const seasons = [
  { key: "kharif", name: "Kharif (summer crops)", sow: "April to July", harvest: "September to December", crops: ["Rice", "Cotton", "Maize", "Sugarcane"] },
  { key: "rabi", name: "Rabi (winter crops)", sow: "October to December", harvest: "March to May", crops: ["Wheat", "Gram (chickpea)", "Mustard", "Potato"] },
];

const monthTip = (m) => {
  if (m === 10 || m === 11) return "This is the main wheat sowing period in Punjab. Sowing on time protects yield, and late sowing after mid-December usually reduces it.";
  if (m === 12 || m === 1) return "Cold nights are common. Watch for frost on vegetables and apply the first irrigation to wheat at the right stage.";
  if (m >= 2 && m <= 4) return "Wheat is maturing. Plan harvesting and drying around the dry spells in the forecast.";
  if (m >= 5 && m <= 7) return "Kharif sowing and the hottest weeks of the year: irrigate early or late in the day.";
  return "Monsoon and post-monsoon weeks: keep an eye on drainage and on fungal diseases after rain.";
};

const time = (d) => d?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const dayName = (d, i) => (i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }));

export default function Weather() {
  const [cityName, setCityName] = useState(CITIES[0].name);
  const [selected, setSelected] = useState(0);
  const city = CITIES.find((c) => c.name === cityName);
  const { data, loading, source, updatedAt, refresh } = useWeather(city);

  const daily = data?.daily;
  const day = daily?.[selected];
  const advice = useMemo(() => (daily ? adviceForDay(daily[selected], daily[selected + 1]) : []), [daily, selected]);
  const alerts = useMemo(() => (daily ? alertsFor(daily) : []), [daily]);
  const season = currentSeason();
  const month = new Date().getMonth() + 1;

  const onCity = (e) => { setCityName(e.target.value); setSelected(0); };

  return (
    <>
      <PageHero
        icon={CloudSun}
        label="Weather and farm advice"
        title="Plan your farm work around the weather."
        subtitle="A 7-day forecast with simple advice on spraying, irrigation, harvesting and crop stress."
      />

      <Container className="relative -mt-14 pb-16">
        {/* CURRENT */}
        <Card padding="p-5 sm:p-7" className="shadow-lift">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select aria-label="Select city" value={cityName} onChange={onCity} className="input w-auto appearance-none pe-10 font-semibold">
                  {CITIES.map((c) => <option key={c.name}>{c.name}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              </div>
              <Badge tone={source === "live" ? "leaf" : "harvest"}>{loading ? "Updating..." : source === "live" ? "Live forecast" : "Sample data (live forecast unavailable)"}</Badge>
            </div>
            <button onClick={refresh} disabled={loading} className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-brand-50 disabled:opacity-60 sm:self-auto">
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} aria-hidden="true" /> Refresh{updatedAt && !loading ? ` · ${time(updatedAt)}` : ""}
            </button>
          </div>

          {!data ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div>
          ) : (
            <motion.div key={cityName + source} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 grid gap-6 md:grid-cols-[1fr_1.4fr]">
              <div className="flex items-center gap-5 rounded-2xl bg-brand-900 p-6 text-white">
                {(() => { const Icon = describeWeather(data.current.code).icon; return <Icon className="h-16 w-16 shrink-0 text-harvest-500" aria-hidden="true" />; })()}
                <div>
                  <p className="flex items-center gap-1.5 text-sm text-[#CFE3DF]"><MapPin className="h-4 w-4" aria-hidden="true" /> {cityName}</p>
                  <p className="tabular font-heading text-5xl font-extrabold">{Math.round(data.current.temp)}°C</p>
                  <p className="text-[#CFE3DF]">{describeWeather(data.current.code).label} · feels like {Math.round(data.current.feels)}°</p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  [Droplets, "Humidity", `${Math.round(data.current.humidity)}%`],
                  [Wind, "Wind", `${Math.round(data.current.wind)} km/h`],
                  [Umbrella, "Rain today", `${daily[0].rain}%`],
                  [Sun, "UV index", daily[0].uv != null ? Math.round(daily[0].uv) : "n/a"],
                ].map(([Icon, label, value]) => (
                  <div key={label} className="rounded-2xl bg-surface-alt p-4">
                    <Icon className="mb-2 h-5 w-5 text-brand-600" aria-hidden="true" />
                    <dt className="text-xs text-ink-muted">{label}</dt>
                    <dd className="tabular text-lg font-extrabold text-brand-900">{value}</dd>
                  </div>
                ))}
                {daily[0].sunrise && (
                  <div className="col-span-2 flex items-center justify-around rounded-2xl bg-harvest-50 p-4 text-sm sm:col-span-4">
                    <span className="flex items-center gap-2"><Sunrise className="h-5 w-5 text-harvest-600" aria-hidden="true" /> Sunrise <b className="tabular">{time(daily[0].sunrise)}</b></span>
                    <span className="flex items-center gap-2"><Sunset className="h-5 w-5 text-harvest-600" aria-hidden="true" /> Sunset <b className="tabular">{time(daily[0].sunset)}</b></span>
                  </div>
                )}
              </dl>
            </motion.div>
          )}
        </Card>

        {/* ALERTS */}
        {alerts.length > 0 && (
          <div className="mt-6 grid gap-3 md:grid-cols-2" role="region" aria-label="Weather alerts">
            {alerts.map((a) => (
              <div key={a.title} className={cn("flex items-start gap-3 rounded-2xl p-4", alertTone[a.tone])}>
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div><p className="font-bold">{a.title} <span className="font-normal opacity-80">· {a.date.toLocaleDateString("en-US", { weekday: "long" })}</span></p><p className="text-sm">{a.text}</p></div>
              </div>
            ))}
          </div>
        )}

        {/* HOURLY */}
        {data && (
          <Card className="mt-6" padding="p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold"><Thermometer className="h-5 w-5 text-harvest-600" aria-hidden="true" /> Next 24 hours</h2>
              <p className="text-sm text-ink-muted">Temperature and chance of rain</p>
            </div>
            <HourlyChart data={data.hourly} />
          </Card>
        )}

        {/* 7 DAY */}
        {daily && (
          <section className="mt-6" aria-labelledby="seven-day">
            <h2 id="seven-day" className="mb-4 text-lg font-bold">7-day forecast</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7" role="tablist" aria-label="Choose a day">
              {daily.map((d, i) => {
                const { icon: Icon, label } = describeWeather(d.code);
                const active = i === selected;
                return (
                  <button key={i} role="tab" aria-selected={active} onClick={() => setSelected(i)}
                    className={cn("rounded-2xl border p-4 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
                      active ? "border-brand-600 bg-brand-600 text-white shadow-lift" : "border-line bg-white hover:-translate-y-0.5 hover:shadow-card")}>
                    <p className="text-sm font-semibold">{dayName(d.date, i)}</p>
                    <Icon className={cn("mx-auto my-3 h-8 w-8", active ? "text-harvest-500" : "text-brand-600")} aria-label={label} />
                    <p className="tabular font-bold">{Math.round(d.max)}° <span className={cn("font-normal", active ? "text-[#CFE3DF]" : "text-ink-muted")}>{Math.round(d.min)}°</span></p>
                    <p className={cn("mt-1 flex items-center justify-center gap-1 text-xs", active ? "text-[#CFE3DF]" : "text-ink-muted")}><Umbrella className="h-3 w-3" aria-hidden="true" />{d.rain}%</p>
                  </button>
                );
              })}
            </div>

            {/* ADVICE */}
            <Card className="mt-5" padding="p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold">Farm advice for {selected === 0 ? "today" : day.date.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "short" })}</h3>
                <Badge tone="neutral">{describeWeather(day.code).label} · {Math.round(day.max)}° / {Math.round(day.min)}°</Badge>
              </div>
              <motion.div key={cityName + selected + source} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="grid gap-4 sm:grid-cols-2">
                {advice.map((a) => {
                  const s = statusStyle[a.status];
                  return (
                    <div key={a.title} className="rounded-2xl border border-line p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-brand-900">{a.title}</p>
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", s.chip)}><s.icon className="h-3.5 w-3.5" aria-hidden="true" />{s.label}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{a.text}</p>
                    </div>
                  );
                })}
              </motion.div>
              <p className="mt-4 text-xs text-ink-muted">General guidance based on the forecast. Always follow product labels and local agriculture extension advice.</p>
            </Card>
          </section>
        )}

        {/* SEASON */}
        <section className="mt-10" aria-labelledby="season">
          <h2 id="season" className="mb-4 flex items-center gap-2 text-lg font-bold"><CalendarDays className="h-5 w-5 text-brand-600" aria-hidden="true" /> Crop seasons in Pakistan</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {seasons.map((s) => (
              <div key={s.key} className={cn("rounded-card border p-6", s.key === season ? "border-brand-600 bg-brand-50" : "border-line bg-white")}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-lg font-bold"><Sprout className="h-5 w-5 text-leaf-600" aria-hidden="true" /> {s.name}</h3>
                  {s.key === season && <Badge tone="brand">Current season</Badge>}
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-ink-muted">Sowing</dt><dd className="font-semibold">{s.sow}</dd></div>
                  <div><dt className="text-ink-muted">Harvest</dt><dd className="font-semibold">{s.harvest}</dd></div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">{s.crops.map((c) => <span key={c} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-line">{c}</span>)}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-2xl bg-harvest-50 p-4 text-sm text-[#6B4A0B]"><b>This month:</b> {monthTip(month)}</p>
        </section>

        <p className="mt-8 text-center text-xs text-ink-muted">Weather data by <a href="https://open-meteo.com/" className="underline hover:text-brand-600" target="_blank" rel="noreferrer">Open-Meteo.com</a></p>
      </Container>
    </>
  );
}
