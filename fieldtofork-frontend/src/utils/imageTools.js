// Small browser-side image helpers for the crop doctor page.

export const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
export const MAX_MB = 5;

export function validateImage(file) {
  if (!file) return "Please choose a photo.";
  if (!ACCEPTED.includes(file.type)) return "Please use a JPG, PNG or WEBP image.";
  if (file.size > MAX_MB * 1024 * 1024) return `This photo is larger than ${MAX_MB} MB. Please choose a smaller one.`;
  return "";
}

export const formatSize = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);

// Small square thumbnail (data URL) stored with each scan in the history.
export function makeThumbnail(file, size = 96) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const ctx = c.getContext("2d");
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(""); };
    img.src = url;
  });
}

// Draws a simple leaf picture so people can try the tool without their own photo.
export function createDemoLeaf() {
  return new Promise((resolve) => {
    const c = document.createElement("canvas");
    c.width = 640; c.height = 480;
    const g = c.getContext("2d");
    g.fillStyle = "#1c3d2e"; g.fillRect(0, 0, 640, 480);
    g.fillStyle = "#2d5a3d";
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 97) % 640, (i * 53) % 480, 40 + (i % 5) * 12, 0, 7); g.globalAlpha = 0.18; g.fill(); }
    g.globalAlpha = 1;
    g.beginPath(); g.moveTo(320, 40); g.bezierCurveTo(120, 90, 90, 330, 320, 450); g.bezierCurveTo(550, 330, 520, 90, 320, 40); g.closePath();
    g.fillStyle = "#4f9a3a"; g.fill();
    g.strokeStyle = "#9fd68c"; g.lineWidth = 5; g.beginPath(); g.moveTo(320, 45); g.lineTo(320, 445); g.stroke();
    g.lineWidth = 2.5;
    [[150, 230], [210, 190], [270, 150], [330, 110]].forEach(([y, dx]) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(320, y + 80); g.lineTo(320 + s * dx * 0.9, y + 20); g.stroke(); } });
    [[250, 160, 22], [400, 210, 18], [290, 300, 26], [380, 340, 14], [225, 250, 12]].forEach(([x, y, r]) => {
      g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fillStyle = "rgba(201,162,39,0.6)"; g.fill();
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#6b3e17"; g.fill();
    });
    c.toBlob((blob) => resolve(new File([blob], "demo-leaf.png", { type: "image/png" })), "image/png");
  });
}
