import { PLATFORMS } from "../data/platforms.js";
import { BRAND_TAKEBACK, OUTDOOR_BRANDS_NO_TAKEBACK, LUXURY_BRANDS } from "../data/brands.js";

const ROUTING_RULES = {
  luxury: ["realreal", "poshmark"],
  // Outdoor without a take-back: resale platforms with strong outdoor communities
  outdoor: ["poshmark", "depop", "thredup", "goodwill_sf"],
  casual: ["depop", "poshmark", "thredup", "goodwill_sf"],
  formalwear: ["realreal", "poshmark", "thredup"],
  activewear: ["poshmark", "depop", "thredup"],
  vintage: ["depop", "poshmark"],
};

// Ranking by user priority. Keys not listed (e.g. most brand programs) sort first,
// since a brand's own program is usually the best match for that brand's item.
const PRIORITY_ORDER = {
  money: ["realreal", "poshmark", "depop", "arcteryx", "patagonia", "eileen_fisher", "thredup", "goodwill_sf", "swap_sf"],
  closest: ["goodwill_sf", "eileen_fisher", "patagonia", "swap_sf", "thredup", "realreal", "poshmark", "depop", "arcteryx"],
  easiest: ["thredup", "eileen_fisher", "patagonia", "arcteryx", "goodwill_sf", "poshmark", "depop", "realreal", "swap_sf"],
};

const rank = (order, id) => order.indexOf(id); // -1 (unlisted) sorts to the top

function baseRoute({ category, brand }) {
  const takebackKey = Object.keys(BRAND_TAKEBACK).find((b) => brand.includes(b));
  if (takebackKey) return [...BRAND_TAKEBACK[takebackKey]];
  if (LUXURY_BRANDS.some((b) => brand.includes(b))) return [...ROUTING_RULES.luxury];
  if (OUTDOOR_BRANDS_NO_TAKEBACK.some((b) => brand.includes(b))) return [...ROUTING_RULES.outdoor];

  if (category === "outdoor" || category.includes("jacket") || category.includes("fleece")) return [...ROUTING_RULES.outdoor];
  if (category === "vintage" || category.includes("retro")) return [...ROUTING_RULES.vintage];
  if (category === "formalwear" || category.includes("suit") || category.includes("blazer")) return [...ROUTING_RULES.formalwear];
  if (category === "activewear" || category.includes("yoga") || category.includes("sport")) return [...ROUTING_RULES.activewear];
  if (category === "luxury") return [...ROUTING_RULES.luxury];
  return [...ROUTING_RULES.casual];
}

/**
 * Turn a garment analysis + user priority into up to 5 ranked destinations.
 * @param {{category?:string, brand?:string|null, condition?:string}} analysis
 * @param {"money"|"closest"|"easiest"} priority
 */
export function routeItems(analysis, priority) {
  const category = (analysis.category || "").toLowerCase();
  const brand = (analysis.brand || "").toLowerCase();
  const condition = (analysis.condition || "").toLowerCase();

  let ids = baseRoute({ category, brand });

  // Always include local options
  for (const local of ["goodwill_sf", "swap_sf"]) if (!ids.includes(local)) ids.push(local);

  const order = PRIORITY_ORDER[priority];
  if (order) ids.sort((a, b) => rank(order, a) - rank(order, b));

  // Worn items: skip high-bar resale platforms
  if (condition.includes("worn") || condition.includes("poor")) {
    ids = ids.filter((p) => !["realreal", "poshmark"].includes(p));
    ids.unshift("goodwill_sf", "thredup");
  }

  return [...new Set(ids)].slice(0, 5).map((id) => ({ id, ...PLATFORMS[id] }));
}
