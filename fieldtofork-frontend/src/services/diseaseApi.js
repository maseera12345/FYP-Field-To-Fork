import { DISEASES, SUPPORTED_CROPS } from "../data/diseases";

/*
  DEMO MODE: until the MobileNetV2 service is connected, this returns a simulated result so the
  whole screen can be built and demonstrated. The simulation is deterministic (same photo -> same result).

  TODO (backend phase): replace detectDisease() with
    const form = new FormData(); form.append("image", file); form.append("crop", crop);
    const res = await fetch(`${API_URL}/disease/detect`, { method: "POST", body: form, credentials: "include" });
    return normalise(await res.json());
  The page only needs the object shape returned below.
*/
const hash = (s) => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7);
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function detectDisease(file, { crop = "auto" } = {}) {
  await delay(2800);
  const pool = crop === "auto" ? DISEASES : DISEASES.filter((d) => d.crop === crop);
  const h = hash(`${file.name}-${file.size}`);
  const main = pool[h % pool.length];
  const confidence = 78 + (h % 19); // 78 to 96

  // two runner-up predictions that share the remaining probability
  const others = pool.filter((d) => d.id !== main.id).sort((a, b) => hash(a.id + h) - hash(b.id + h)).slice(0, 2);
  let left = 100 - confidence;
  const predictions = [{ id: main.id, name: `${main.crop}: ${main.name}`, confidence }];
  others.forEach((o, i) => {
    const share = i === 0 ? Math.round(left * 0.65) : left;
    predictions.push({ id: o.id, name: `${o.crop}: ${o.name}`, confidence: Math.max(share, 0) });
    left -= share;
  });

  return { id: `scan-${Date.now()}`, createdAt: new Date().toISOString(), simulated: true, crop: main.crop, diseaseId: main.id, confidence, predictions };
}

export { SUPPORTED_CROPS };
