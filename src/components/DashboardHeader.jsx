import ThemeToggle from "./ThemeToggle";

export default function DashboardHeader({
  search,
  setSearch,
}) {
  return (
    <header className="dashboard-header">
      <div className="header-left">
        <div className="brand-icon">E</div>

        <div>
          <h1>Evidence Hub</h1>
          <p>Evidence management dashboard</p>
        </div>
      </div>

      <div className="header-right">
        <div className="search-box">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search evidence..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </div>

        <ThemeToggle />
        <div className="avatar">U</div>
      </div>
    </header>
  );
}