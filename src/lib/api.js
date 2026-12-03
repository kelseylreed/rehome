// Thin client for the local API proxy (see /server). The Anthropic key never reaches the browser.

async function post(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export const analyzeGarment = (base64, mimeType) =>
  post("/api/analyze", { image: base64, mimeType });

export const lookupBrand = (brand) => post("/api/brand-lookup", { brand });
