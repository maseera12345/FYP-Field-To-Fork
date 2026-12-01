import { useCallback, useEffect, useState } from "react";

// Live data from Open-Meteo (free, no API key). If the request fails (offline, blocked) we fall back
// to realistic SAMPLE data so the page never looks broken, and we tell the user which one they see.
const API = "https://api.open-meteo.com/v1/forecast";

export function buildUrl(city) {
  const p = new URLSearchParams({
    latitude: city.lat,
    longitude: city.lon,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max,sunrise,sunset",
    timezone: "Asia/Karachi",
    forecast_days: "7",
  });
  return `${API}?${p}`;
}

// Open-Meteo response -> the shape the page uses
export function normalize(json) {
  const c = json.current;
  const nowMs = new Date(c.time).getTime();
  const hourly = json.hourly.time
    .map((t, i) => ({ time: new Date(t), temp: json.hourly.temperature_2m[i], rain: json.hourly.precipitation_probability[i] ?? 0 }))
    .filter((h) => h.time.getTime() >= nowMs - 30 * 60 * 1000)
    .slice(0, 24);
  const d = json.daily;
  const daily = d.time.map((t, i) => ({
    date: new Date(`${t}T12:00`),
    code: d.weather_code[i],
    max: d.temperature_2m_max[i],
    min: d.temperature_2m_min[i],
    rain: d.precipitation_probability_max[i] ?? 0,
    rainSum: d.precipitation_sum[i] ?? 0,
    wind: d.wind_speed_10m_max[i],
    uv: d.uv_index_max[i],
    sunrise: d.sunrise?.[i] ? new Date(d.sunrise[i]) : null,
    sunset: d.sunset?.[i] ? new Date(d.sunset[i]) : null,
  }));
  return {
    current: { temp: c.temperature_2m, feels: c.apparent_temperature, humidity: c.relative_humidity_2m, wind: c.wind_speed_10m, precip: c.precipitation, code: c.weather_code, time: new Date(c.time) },
    hourly,
    daily,
  };
}

/* ---------------------------- sample fallback ---------------------------- */
// Typical Punjab-plains highs by month (Jan..Dec). City `delta` shifts them.
const MONTH_HIGH = [19, 22, 28, 35, 40, 41, 37, 35, 35, 33, 27, 21];

function rng(seed) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleWeather(city) {
  const now = new Date();
  const seed = [...city.name].reduce((a, ch) => a + ch.charCodeAt(0), 0) * 1000 + now.getFullYear() * 400 + now.getMonth() * 31 + now.getDate();
  const rand = rng(seed);
  const baseHigh = MONTH_HIGH[now.getMonth()] + city.delta;
  const codes = [0, 1, 2, 3, 61, 80];

  const daily = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const code = codes[Math.floor(rand() * codes.length)];
    const wet = code >= 61;
    const max = Math.round(baseHigh + (rand() - 0.5) * 6 - (wet ? 2 : 0));
    return { date, code, max, min: Math.round(max - 10 - rand() * 3), rain: wet ? 55 + Math.round(rand() * 35) : Math.round(rand() * 25), rainSum: wet ? Math.round(rand() * 12 * 10) / 10 : 0, wind: Math.round(6 + rand() * 18), uv: Math.round(3 + rand() * 6), sunrise: null, sunset: null };
  });

  const hour = now.getHours();
  const today = daily[0];
  const hourly = Array.from({ length: 24 }, (_, i) => {
    const time = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour + i);
    const h = time.getHours();
    const swing = Math.cos(((h - 15) / 24) * 2 * Math.PI); // warmest around 3 pm
    const temp = Math.round(((today.max + today.min) / 2 + swing * ((today.max - today.min) / 2)) * 10) / 10;
    return { time, temp, rain: Math.max(0, Math.min(100, Math.round(today.rain + (rand() - 0.5) * 20))) };
  });

  return {
    current: { temp: hourly[0].temp, feels: hourly[0].temp - 1, humidity: Math.round(40 + rand() * 40), wind: today.wind, precip: 0, code: today.code, time: now },
    hourly,
    daily,
  };
}

export function useWeather(city) {
  const [state, setState] = useState({ data: null, loading: true, source: "live" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    setState((s) => ({ ...s, loading: true }));

    fetch(buildUrl(city), { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`Weather request failed (${r.status})`);
        return r.json();
      })
      .then((json) => setState({ data: normalize(json), loading: false, source: "live", updatedAt: new Date() }))
      .catch((err) => {
        if (err.name === "AbortError" && controller.signal.reason === "unmount") return;
        setState({ data: sampleWeather(city), loading: false, source: "sample", updatedAt: new Date() });
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort("unmount");
    };
  }, [city, tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, refresh };
}
