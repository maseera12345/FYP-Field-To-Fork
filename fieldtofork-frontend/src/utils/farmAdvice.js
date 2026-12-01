// Simple, rule-based farming guidance from a day's forecast. General guidance only.
// status: "good" | "caution" | "avoid"
export function adviceForDay(day, nextDay) {
  const wet = day.rain >= 50 || day.rainSum >= 2;
  const windy = day.wind >= 20;
  const hot = day.max >= 38;
  const cold = day.min <= 4;
  const rainSoon = wet || (nextDay && nextDay.rain >= 60);

  const spraying = wet || windy
    ? { status: "avoid", title: "Spraying", text: wet ? "Rain is likely, which can wash spray off the leaves. Wait for a dry window." : "Strong wind will carry spray away from the crop. Try early morning or another day." }
    : day.wind >= 14 || day.rain >= 30
      ? { status: "caution", title: "Spraying", text: "Conditions are borderline. Spray early in the morning when the wind is calmer." }
      : { status: "good", title: "Spraying", text: "Calm and dry. A good day to apply crop protection, following the product label." };

  const irrigation = rainSoon
    ? { status: "avoid", title: "Irrigation", text: "Rain is expected soon. You can usually hold back irrigation and save water." }
    : hot
      ? { status: "caution", title: "Irrigation", text: "Hot and dry. Irrigate early morning or evening to reduce evaporation loss." }
      : { status: "good", title: "Irrigation", text: "No rain expected. Irrigate according to soil moisture and your crop's stage." };

  const harvest = wet
    ? { status: "avoid", title: "Harvest and drying", text: "Wet weather can spoil harvested grain and slow drying. Cover produce and delay if you can." }
    : { status: "good", title: "Harvest and drying", text: "Dry conditions are good for harvesting and sun-drying grain and produce." };

  const stress = hot
    ? { status: "avoid", title: "Crop and livestock stress", text: "Very high temperature. Watch for heat stress, give animals shade and water." }
    : cold
      ? { status: "avoid", title: "Crop and livestock stress", text: "Cold night ahead. Protect young plants and sensitive vegetables from frost." }
      : { status: "good", title: "Crop and livestock stress", text: "Temperatures are within a comfortable range for most crops." };

  return [spraying, irrigation, harvest, stress];
}

export function alertsFor(daily) {
  const out = [];
  const heat = daily.find((d) => d.max >= 40);
  const frost = daily.find((d) => d.min <= 3);
  const storm = daily.find((d) => d.code >= 95);
  const heavy = daily.find((d) => d.rainSum >= 20);
  if (heat) out.push({ tone: "danger", title: "Heat alert", text: `Highs of ${Math.round(heat.max)}°C expected. Plan irrigation and shade for livestock.`, date: heat.date });
  if (frost) out.push({ tone: "info", title: "Frost risk", text: `Lows near ${Math.round(frost.min)}°C expected. Protect sensitive crops overnight.`, date: frost.date });
  if (storm) out.push({ tone: "danger", title: "Thunderstorm", text: "Storms are possible. Secure equipment and avoid field work during lightning.", date: storm.date });
  if (heavy) out.push({ tone: "warning", title: "Heavy rain", text: `About ${Math.round(heavy.rainSum)} mm of rain expected. Check drainage in low-lying fields.`, date: heavy.date });
  return out;
}

// Pakistan has two main crop seasons.
export function currentSeason(date = new Date()) {
  const m = date.getMonth() + 1;
  if (m >= 10 || m <= 3) return "rabi";
  return "kharif";
}
