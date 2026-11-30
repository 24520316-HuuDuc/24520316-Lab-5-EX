export default function EvidenceCard({ item }) {
  return (
    <article className="evidence-card">
      <div className="card-top">
        <span className={`category-tag ${item.category.toLowerCase()}`}>
          {item.category}
        </span>

        <span
          className={`status-tag ${
            item.status === "Verified" ? "verified" : "pending"
          }`}
        >
          <span className="status-dot"></span>
          {item.status}
        </span>
      </div>

      <div className="card-content">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>

      <div className="card-meta">
        <span>▤ {item.type}</span>
        <span>◷ {item.date}</span>
      </div>

      <div className="card-footer">
        <span className="source-name">
          Source: {item.source}
        </span>

        <button
          className="view-button"
          type="button"
          onClick={() =>
            window.alert(
              `${item.title}\n\n${item.description}\n\nSource: ${item.source}`
            )
          }
        >
          View details →
        </button>
      </div>
    </article>
  );
}