
import { useMemo, useState } from "react";

import DashboardHeader from "./components/DashboardHeader";
import EvidenceGrid from "./components/EvidenceGrid";
import Pagination from "./components/Pagination";
import { useAppState } from "./context/AppContext";
import usePagination from "./hooks/usePagination";
import { evidenceData } from "./data/evidence";

function App() {
  const { theme } = useAppState();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Filter evidence
  const filteredData = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return evidenceData.filter((item) => {
      const matchesSearch =
        !keyword ||
        item.title?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword) ||
        item.category?.toLowerCase().includes(keyword) ||
        String(item.id ?? "").toLowerCase().includes(keyword);

      const matchesCategory =
        selectedCategory === "All" ||
        item.category === selectedCategory;

      const matchesStatus =
        selectedStatus === "All" ||
        item.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [searchTerm, selectedCategory, selectedStatus]);

  // Pagination
  const {
    currentData,
    currentPage,
    totalPages,
    changePage,
    setCurrentPage,
  } = usePagination(filteredData, 6);

  // Categories
  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        evidenceData
          .map((item) => item.category)
          .filter(Boolean)
      ),
    ],
    []
  );

  // Statuses
  const statuses = useMemo(
    () => [
      "All",
      ...new Set(
        evidenceData
          .map((item) => item.status)
          .filter(Boolean)
      ),
    ],
    []
  );

  // Statistics
  const totalEvidence = evidenceData.length;

  const verifiedCount = evidenceData.filter(
    (item) => item.status === "Verified"
  ).length;

  const pendingCount = evidenceData.filter(
    (item) => item.status === "Pending"
  ).length;

  // Handlers
  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusChange = (event) => {
    setSelectedStatus(event.target.value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSelectedStatus("All");
    setCurrentPage(1);
  };

  return (
    <main className={`dashboard-page theme-${theme}`}>
      <DashboardHeader
        search={searchTerm}
        setSearch={handleSearch}
      />

      <div className="dashboard-content">
        {/* Dashboard introduction */}
        <section className="welcome-section">
          <div>
            <p className="eyebrow">
              EVIDENCE MANAGEMENT PLATFORM
            </p>

            <h1>Evidence Dashboard</h1>

            <p className="welcome-description">
              Explore, review and manage collected evidence.
            </p>
          </div>

          <div className="campaign-tag">
            #JusticeForHimassTanVuu
          </div>
        </section>

        {/* Statistics */}
        <section
          className="stats-grid"
          aria-label="Evidence statistics"
        >
          <article className="stat-card">
            <div className="stat-icon">📁</div>
            <div>
              <p className="stat-label">Total Evidence</p>
              <h2>{totalEvidence}</h2>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon">✓</div>
            <div>
              <p className="stat-label">Verified Evidence</p>
              <h2>{verifiedCount}</h2>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon">◷</div>
            <div>
              <p className="stat-label">Pending Review</p>
              <h2>{pendingCount}</h2>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon">🔎</div>
            <div>
              <p className="stat-label">Search Results</p>
              <h2>{filteredData.length}</h2>
            </div>
          </article>
        </section>

        {/* Evidence library */}
        <section className="library-section">
          <div className="library-heading">
            <div>
              <h2>Evidence Library</h2>
              <p>
                Browse and filter all available evidence.
              </p>
            </div>

            <div className="filter-group">
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                aria-label="Filter by category"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "All"
                      ? "All Categories"
                      : category}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={handleStatusChange}
                aria-label="Filter by status"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status === "All"
                      ? "All Statuses"
                      : status}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="reset-filter"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="results-info">
            <span>
              Showing <strong>{currentData.length}</strong> of{" "}
              <strong>{filteredData.length}</strong> results
            </span>

            <span>
              Page {currentPage} of {totalPages}
            </span>
          </div>

          {filteredData.length > 0 ? (
            <>
              <EvidenceGrid evidence={currentData} />

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                changePage={changePage}
              />
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>

              <h3>No evidence found</h3>

              <p>
                Try changing your search keyword or filters.
              </p>

              <button
                type="button"
                className="reset-filter"
                onClick={handleResetFilters}
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <p>
            Evidence Dashboard · #JusticeForHimassTanVuu
          </p>
        </footer>
      </div>
    </main>
  );
}

export default App;
