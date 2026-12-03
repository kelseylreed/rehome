// Minimal proxy so the Anthropic API key stays server-side.
import "dotenv/config";
import express from "express";

const app = express();
app.use(express.json({ limit: "15mb" })); // base64 photos

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const PORT = process.env.PORT || 8787;

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn("⚠️  ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.");
}

const ANALYZE_PROMPT = `Analyze this clothing item for a sustainable fashion rehoming app. Respond ONLY with a JSON object, no markdown, no backticks, no preamble.

Return exactly this structure:
{
  "garment_type": "e.g. jacket, jeans, sweater, dress, t-shirt",
  "category": "one of: casual, formalwear, activewear, outdoor, vintage, luxury",
  "brand": "brand name if visible, or null",
  "condition": "one of: Excellent, Good, Fair, Worn",
  "material_hints": "e.g. wool, cotton, synthetic, denim",
  "color": "primary color description",
  "resale_potential": "one of: High, Medium, Low",
  "quick_take": "One friendly sentence about this item and its rehoming potential, max 15 words"
}`;

const brandPrompt = (brand) =>
  `Does the clothing brand ${JSON.stringify(brand)} have an official take-back, resale, repair, or recycling program for their garments? Respond ONLY with a JSON object, no markdown, no backticks.

Return exactly:
{
  "has_program": true or false,
  "program_name": "name of the program if it exists, or null",
  "summary": "One sentence describing the program or why none exists. Max 20 words.",
  "url": "direct URL to the program page if it exists, or null",
  "confidence": "high, medium, or low"
}`;

async function askClaude(content, maxTokens) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [{ role: "user", content }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.content?.[0]?.text ?? "";
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

app.post("/api/analyze", async (req, res) => {
  try {
    const { image, mimeType } = req.body;
    if (!image) return res.status(400).json({ error: "image is required" });
    const result = await askClaude(
      [
        { type: "image", source: { type: "base64", media_type: mimeType || "image/jpeg", data: image } },
        { type: "text", text: ANALYZE_PROMPT },
      ],
      1000
    );
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "analysis failed" });
  }
});

app.post("/api/brand-lookup", async (req, res) => {
  try {
    const brand = String(req.body.brand ?? "").trim().slice(0, 80);
    if (!brand) return res.status(400).json({ error: "brand is required" });
    res.json(await askClaude(brandPrompt(brand), 400));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "lookup failed" });
  }
});

app.listen(PORT, () => console.log(`API proxy listening on http://localhost:${PORT}`));
