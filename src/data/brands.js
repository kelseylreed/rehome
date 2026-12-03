// Brands with their own take-back / resale / repair programs.
// Each maps to an ordered list of platform keys (see platforms.js).
export const BRAND_TAKEBACK = {
  // Outdoor / performance
  patagonia:        ["patagonia", "poshmark", "depop", "thredup"],
  arcteryx:         ["arcteryx", "poshmark", "depop"],
  "arc'teryx":      ["arcteryx", "poshmark", "depop"],
  "north face":     ["northface", "poshmark", "depop", "thredup"],
  "the north face": ["northface", "poshmark", "depop", "thredup"],

  // Lifestyle / sustainable
  "eileen fisher":  ["eileen_fisher", "poshmark", "thredup"],
  "levi's":         ["levis", "poshmark", "depop", "thredup"],
  levis:            ["levis", "poshmark", "depop", "thredup"],
  "levi strauss":   ["levis", "poshmark", "depop", "thredup"],
  madewell:         ["madewell", "poshmark", "depop"],
  "nudie jeans":    ["nudie", "poshmark", "depop"],
  nudie:            ["nudie", "poshmark", "depop"],
  allbirds:         ["allbirds", "thredup", "poshmark"],
  tentree:          ["tentree", "poshmark", "thredup"],
  outerknown:       ["outerknown", "poshmark"],
  reformation:      ["reformation", "thredup"],
  barbour:          ["barbour", "poshmark", "depop"],

  // Fast fashion drop-boxes (lower-quality programs; flagged with a note)
  "h&m":            ["hm", "thredup", "goodwill_sf"],
  zara:             ["zara_takeback", "thredup", "goodwill_sf"],
  adidas:           ["adidas", "poshmark", "depop", "thredup"],
};

// Outdoor brands with no take-back program: route to resale instead.
// (The North Face was listed here originally but has a program; removed.)
export const OUTDOOR_BRANDS_NO_TAKEBACK = [
  "rab", "mammut", "mountain hardwear", "marmot", "black diamond",
  "salomon", "columbia", "norrona", "fjallraven", "haglofs", "montbell",
];

export const LUXURY_BRANDS = [
  "gucci", "prada", "louis vuitton", "chanel", "hermès", "hermes",
  "burberry", "saint laurent", "balenciaga", "bottega", "valentino",
  "versace", "fendi", "loewe",
];
