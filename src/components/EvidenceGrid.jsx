import EvidenceCard from "./EvidenceCard";

export default function EvidenceGrid({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="evidence-grid-container">
        <div className="empty-state">
          <div className="empty-icon">⌕</div>
          <h3>No evidence found</h3>
          <p>Try changing your search or filter.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="evidence-grid-container">
      <div className="evidence-grid">
        {data.map((item) => (
          <EvidenceCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}