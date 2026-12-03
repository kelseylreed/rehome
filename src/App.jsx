import { useState, useRef, useCallback } from "react";
import BrandSearch from "./components/BrandSearch.jsx";
import RecommendationCard from "./components/RecommendationCard.jsx";
import { analyzeGarment } from "./lib/api.js";
import { routeItems } from "./lib/routing.js";

const PRIORITY_OPTIONS = [
  { id: "money", label: "Most $", sub: "Maximize resale value", icon: "💰" },
  { id: "closest", label: "Closest", sub: "Nearest Bay Area drop-off", icon: "📍" },
  { id: "easiest", label: "Easiest", sub: "Lowest effort, mail-in", icon: "✉️" },
];
const PRIORITY_BADGE = { money: "💰 Most $", closest: "📍 Closest", easiest: "✉️ Easiest" };

const CONDITION_COLOR = { Excellent: "#2D6A4F", Good: "#52B788", Fair: "#F4A261", Worn: "#ADB5BD" };
const POTENTIAL_COLOR = { High: "#2D6A4F", Medium: "#F4A261", Low: "#ADB5BD" };

export default function App() {
  const [step, setStep] = useState("upload"); // upload | analyzing | priority | results
  const [imageUrl, setImageUrl] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [priority, setPriority] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [impactCount, setImpactCount] = useState(3); // seed number for the pilot banner
  const [loggedItems, setLoggedItems] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);
  const [brandOverride, setBrandOverride] = useState(null);
  const fileRef = useRef();

  const analyzeImage = async (base64, mimeType) => {
    setStep("analyzing");
    setError(null);
    try {
      setAnalysis(await analyzeGarment(base64, mimeType));
      setStep("priority");
    } catch (err) {
      console.error(err);
      setError("Couldn't analyze the image. Please try another photo.");
      setStep("upload");
    }
  };

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setImageUrl(dataUrl); // data URL is always valid, unlike createObjectURL
      analyzeImage(dataUrl.split(",")[1], file.type);
    };
    reader.readAsDataURL(file);
  }, []);

  const handlePriority = (p) => {
    setPriority(p);
    const effective = brandOverride ? { ...analysis, brand: brandOverride } : analysis;
    setRecommendations(routeItems(effective, p));
    setStep("results");
  };

  const handleLog = (name) => {
    setLoggedItems((prev) => [...prev, name]);
    setImpactCount((prev) => prev + 1);
  };

  const reset = () => {
    setStep("upload");
    setImageUrl(null);
    setAnalysis(null);
    setPriority(null);
    setRecommendations([]);
    setError(null);
    setBrandOverride(null);
  };

  return (
    <div>
      <nav className="nav">
        <div className="nav-logo">rehome</div>
        <div className="nav-impact">
          <div className="impact-dot">{impactCount}</div>
          items rehomed in SF
        </div>
      </nav>

      {step === "upload" && (
        <>
          <div className="hero">
            <div className="hero-tag">🌱 Bay Area Pilot</div>
            <h1 className="hero-title">
              Find your clothes<br /><em>a better ending.</em>
            </h1>
            <p className="hero-sub">
              Snap a photo of any garment and we'll tell you exactly where to send it —
              whether you want the most money, the nearest drop-off, or just the easiest option.
            </p>
          </div>

          <div className="upload-zone">
            <div
              className={`drop-area ${dragging ? "dragging" : ""}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
            >
              <div className="drop-icon">📸</div>
              <div className="drop-title">Drop a photo of your item</div>
              <div className="drop-sub">JPG, PNG, HEIC — any clothing photo works</div>
              <button className="drop-btn">Choose Photo</button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </div>
            {error && <div className="error-msg">⚠️ {error}</div>}
          </div>
        </>
      )}

      {step === "analyzing" && (
        <div className="analyzing-wrap">
          {imageUrl && <img src={imageUrl} alt="Uploaded item" className="analyzing-img" />}
          <div className="spinner" />
          <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 8 }}>Analyzing your item...</h2>
          <p style={{ color: "#888", fontSize: 15 }}>Identifying garment type, brand & condition</p>
        </div>
      )}

      {step === "priority" && analysis && (
        <div className="priority-wrap">
          <div className="item-card">
            {imageUrl && <img src={imageUrl} alt="Item" className="item-img" />}
            <div className="item-meta">
              <div className="item-title">{analysis.garment_type}</div>
              <div className="item-brand">
                {analysis.brand ? `by ${analysis.brand}` : "Brand not identified"} · {analysis.color}
              </div>
              <div className="item-tags">
                <span className="tag" style={{ background: CONDITION_COLOR[analysis.condition] + "22", color: CONDITION_COLOR[analysis.condition] }}>
                  {analysis.condition} condition
                </span>
                <span className="tag" style={{ background: POTENTIAL_COLOR[analysis.resale_potential] + "22", color: POTENTIAL_COLOR[analysis.resale_potential] }}>
                  {analysis.resale_potential} resale potential
                </span>
                {analysis.material_hints && (
                  <span className="tag" style={{ background: "#F5F0E8", color: "#795548" }}>{analysis.material_hints}</span>
                )}
              </div>
              {analysis.quick_take && <p className="item-quicktake">"{analysis.quick_take}"</p>}
            </div>
          </div>

          <BrandSearch initialBrand={analysis.brand} onBrandConfirmed={setBrandOverride} />

          <div className="priority-label">What matters most to you?</div>
          <div className="priority-grid">
            {PRIORITY_OPTIONS.map((opt) => (
              <button key={opt.id} className="priority-btn" onClick={() => handlePriority(opt.id)}>
                <div className="p-icon">{opt.icon}</div>
                <div className="p-label">{opt.label}</div>
                <div className="p-sub">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "results" && (
        <div className="results-wrap">
          <div className="item-card" style={{ marginBottom: 20, padding: "16px 20px" }}>
            {imageUrl && (
              <img src={imageUrl} alt="Item" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} />
            )}
            <div className="item-meta">
              <div style={{ fontSize: 16, fontWeight: 600, textTransform: "capitalize" }}>{analysis?.garment_type}</div>
              <div style={{ fontSize: 13, color: "#888" }}>
                {brandOverride || analysis?.brand || "Unbranded"} · {analysis?.condition} condition
              </div>
            </div>
            <div className="results-mode">{PRIORITY_BADGE[priority]}</div>
          </div>

          <div className="results-title">Your best options</div>

          {recommendations.map((rec, i) => (
            <RecommendationCard key={rec.id} rec={rec} isFirst={i === 0} onLog={() => handleLog(rec.name)} />
          ))}

          <div className="try-again">
            Have another item? <button onClick={reset}>Rehome something else →</button>
          </div>
        </div>
      )}

      {loggedItems.length > 0 && (
        <div className="impact-banner">
          🌱 You've logged <span>{loggedItems.length}</span> item{loggedItems.length > 1 ? "s" : ""} rehomed this session.
          Every piece kept out of landfill counts.
        </div>
      )}
    </div>
  );
}
