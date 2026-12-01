// Contact form service.
// TODO (backend phase): replace the body with
//   const res = await fetch(`${API_URL}/contact`, { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload) });
// The page itself does not need to change.
export async function sendContactMessage(payload) {
  await new Promise((r) => setTimeout(r, 900)); // simulate network
  return { ref: `FTF-${Math.floor(1000 + Math.random() * 9000)}`, payload };
}
