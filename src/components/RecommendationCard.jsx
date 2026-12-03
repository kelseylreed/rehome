import { useState } from "react";

const TYPE_LABEL = {
  resale: "Resale Platform",
  "mail-in": "Mail-In Service",
  local: "Local Drop-Off",
  brand: "Brand Take-Back",
};

const CTA = { local: "Get Directions →", "mail-in": "Request Kit →" };

export default function RecommendationCard({ rec, isFirst, onLog }) {
  const [logged, setLogged] = useState(false);

  const handleLog = () => {
    setLogged(true);
    onLog();
  };

  return (
    <div className={`rec-card ${isFirst ? "first" : ""}`}>
      <div className="rec-header">
        <div className="rec-icon">{rec.icon}</div>
        <div>
          <div className="rec-name">{rec.name}</div>
          <div className="rec-type">{TYPE_LABEL[rec.type] || rec.type}</div>
        </div>
        {isFirst && <span className="rec-badge">Best Match</span>}
      </div>

      <p className="rec-desc">{rec.desc}</p>

      <div className="rec-meta">
        <div className="rec-meta-item"><strong>Effort:</strong> {rec.effort}</div>
        <div className="rec-meta-item"><strong>Timeline:</strong> {rec.timeline}</div>
        {rec.affiliate && <div className="rec-meta-item earn">💸 Earn $</div>}
      </div>

      {rec.locations && (
        <div className="locations">
          {rec.locations.map((loc) => (
            <div key={loc} className="loc-item"><span>📍</span> {loc}</div>
          ))}
        </div>
      )}

      {rec.note && <div className="rec-note">⚠️ {rec.note}</div>}

      <div className="rec-actions">
        <a href={rec.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
          {CTA[rec.type] || "Go to Site →"}
        </a>
        <button className={`btn-secondary ${logged ? "done" : ""}`} onClick={handleLog} disabled={logged}>
          {logged ? "✓ Logged!" : "I did it!"}
        </button>
      </div>
    </div>
  );
}
