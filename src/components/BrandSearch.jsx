import { useState, useEffect } from "react";
import { lookupBrand } from "../lib/api.js";

export default function BrandSearch({ initialBrand, onBrandConfirmed }) {
  const [brand, setBrand] = useState(initialBrand || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleLookup = async (brandToSearch) => {
    const q = (brandToSearch ?? brand).trim();
    if (!q) return;
    setLoading(true);
    setResult(null);
    onBrandConfirmed(q);
    try {
      setResult(await lookupBrand(q));
    } catch {
      setResult({ has_program: null, summary: "Couldn't look up this brand right now.", confidence: "low" });
    }
    setLoading(false);
  };

  // Auto-search if the brand was identified from the photo
  useEffect(() => {
    if (initialBrand) handleLookup(initialBrand);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const state = result?.has_program === true ? "has-program" : result?.has_program === false ? "no-program" : "unknown";

  return (
    <div className="brand-search-wrap">
      <div className="brand-search-label">🏷 Brand take-back lookup</div>
      <div className="brand-search-row">
        <input
          className="brand-input"
          type="text"
          placeholder="Enter brand name (e.g. Levi's, North Face...)"
          value={brand}
          onChange={(e) => { setBrand(e.target.value); setResult(null); }}
          onKeyDown={(e) => e.key === "Enter" && handleLookup()}
        />
        <button className="brand-lookup-btn" onClick={() => handleLookup()} disabled={loading || !brand.trim()}>
          {loading ? <span className="brand-spinner" /> : "Search"}
        </button>
      </div>

      {result && (
        <div className={`brand-result ${state}`}>
          <div className="brand-result-title">
            {result.has_program === true ? "✅" : result.has_program === false ? "❌" : "❓"}
            {result.has_program === true
              ? result.program_name || "Take-back program found"
              : result.has_program === false
              ? "No official take-back program"
              : "Unknown"}
          </div>
          <div className="brand-result-summary">{result.summary}</div>
          {result.url && (
            <a href={result.url} target="_blank" rel="noopener noreferrer" className="brand-result-link">
              Visit program page →
            </a>
          )}
          {result.confidence === "low" && (
            <div className="brand-result-lowconf">Low confidence — verify directly with the brand.</div>
          )}
        </div>
      )}
    </div>
  );
}
