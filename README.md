# rehome

**Snap a photo of a garment and find it a better ending.**

Rehome is a prototype that reduces friction in the secondhand clothing market. Upload a photo, and it identifies the item (type, brand, condition, resale potential), checks whether the brand runs its own take-back program, then recommends where to send it based on what you care about: **most money**, **closest drop-off**, or **easiest**.

> Status: working prototype, scoped to a Bay Area pilot. Built to test a product idea, not production-ready.

<!-- Add a screenshot or GIF here: docs/demo.gif -->

## Why this exists

Selling or donating clothes means choosing among a dozen platforms and programs, each with different payouts, effort and rules. Most people never get past "I'll deal with this pile later." The idea behind Rehome is to treat a garment as something with a relationship to its owner, and to help it find a good home instead of the landfill.

The product direction came out of customer discovery on both sides of the secondhand market (buying and selling). See [`docs/research.md`](docs/research.md) for the interview guide, pain points and the product ideas that came out of it.

## How it works

1. **Photo analysis.** Claude's vision model returns structured JSON: garment type, category, brand, condition, materials, colour, resale potential and a one-line take.
2. **Brand take-back lookup.** The detected brand (editable by the user) is checked for an official take-back, resale or repair program.
3. **Priority-based routing.** A rules engine (`src/lib/routing.js`) maps brand, category and condition to up to five destinations, then re-ranks by the user's priority.
4. **Action.** Each recommendation shows effort, timeline and a direct link, plus an "I did it!" button that feeds a lightweight impact counter.

### Routing logic

| Signal | Behaviour |
| --- | --- |
| Brand has a take-back program | Brand program first, then resale and mail-in fallbacks |
| Luxury brand | The RealReal, then Poshmark |
| Outdoor brand with no program | Resale platforms with strong outdoor communities |
| Category (vintage, formalwear, activewear, casual) | Category-specific platform mix |
| Condition is Worn/Poor | Skip high-bar resale (RealReal, Poshmark); prefer donation and mail-in |
| Priority: money / closest / easiest | Re-ranks the final list |

Local options (Goodwill, clothing swap) are always included.

## Tech

- React 18 + Vite
- Express proxy (`server/`) so the Anthropic API key stays server-side
- Anthropic Messages API (vision for photo analysis, text for brand lookup)
- No database. State lives in the client for now.

## Run it locally

```bash
git clone https://github.com/<your-username>/rehome.git
cd rehome
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev
```

The web app runs at http://localhost:5173 and proxies `/api/*` to the server on port 8787.

## Project structure

```
src/
  App.jsx                    app flow: upload → analyze → priority → results
  components/                BrandSearch, RecommendationCard
  data/platforms.js          curated destinations (resale, mail-in, local, brand programs)
  data/brands.js             brand → program mapping, luxury and outdoor lists
  lib/routing.js             routing + ranking rules
  lib/api.js                 client for the API proxy
server/index.js              Anthropic API proxy (prompts live here)
docs/research.md             discovery interview guide, pain points, product ideas
```

## Known limitations

- **Program data is hand-curated and goes stale.** Verify URLs and terms before relying on them. The in-app brand lookup uses a language model and is flagged "low confidence" when unsure; it is not a source of truth.
- **Local drop-off addresses are placeholders** for the pilot and need verification.
- **Affiliate flags ("Earn $") are a placeholder** for a possible revenue model; no affiliate links are wired up.
- **Impact counter is client-side only.** The seed number is illustrative, not real data.
- Photos are sent to the Anthropic API for analysis. Nothing is stored by this app.

## Roadmap ideas

Drawn from the research findings:

- **Shopping profile:** sizes by brand, fit preferences, closet items, saved looks
- **Wishlist** to cut impulse buying and catch a secondhand match over time
- **Theme-based search** ("warm jacket for a Chicago winter") instead of keyword filters
- **Fit confidence** for resale, since fear of not being able to return is a major barrier
- Real impact tracking and a data pipeline to keep program info current

## License

MIT
