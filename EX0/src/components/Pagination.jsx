export default function Pagination({
  currentPage,
  totalPages,
  changePage,
}) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination-control"
        disabled={currentPage === 1}
        onClick={() => changePage(currentPage - 1)}
      >
        ← Previous
      </button>

      <div className="page-numbers">
        {Array.from(
          { length: totalPages },
          (_, index) => index + 1
        ).map((page) => (
          <button
            type="button"
            key={page}
            className={`page-number ${
              currentPage === page ? "active" : ""
            }`}
            aria-current={
              currentPage === page ? "page" : undefined
            }
            onClick={() => changePage(page)}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="pagination-control"
        disabled={currentPage === totalPages}
        onClick={() => changePage(currentPage + 1)}
      >
        Next →
      </button>
    </nav>
  );
}