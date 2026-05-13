import { FormEvent, useEffect, useState } from "react";

type HeaderProps = {
  searchQuery: string;
  onSearch: (query: string) => void;
  watchlistCount: number;
  onShowWatchlist: () => void;
  showingWatchlist: boolean;
};

function Header({
  searchQuery,
  onSearch,
  watchlistCount,
  onShowWatchlist,
  showingWatchlist,
}: HeaderProps) {
  const [draft, setDraft] = useState(searchQuery);

  useEffect(() => {
    setDraft(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(draft.trim());
  };

  return (
    <header className="header-bar">
      <div className="header-brand">
        <div className="brand-logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="32" height="32">
            <defs>
              <linearGradient id="brandGradient" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#67d7d8" />
                <stop offset="100%" stopColor="#4f77ff" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="8" fill="url(#brandGradient)" />
            <path
              d="M12 9.5v13l11-6.5z"
              fill="#0b1020"
            />
          </svg>
        </div>
        <div>
          <p className="eyebrow">PickFlix</p>
          <h1>Find tonight's perfect movie</h1>
          <p className="header-tagline">
            Discover, filter, and watch — your next movie night starts here.
          </p>
        </div>
      </div>

      <div className="header-actions">
        <form className="search-form" onSubmit={handleSubmit} role="search">
          <span className="search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <circle
                cx="11"
                cy="11"
                r="7"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="m20 20-3.5-3.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <input
            type="search"
            placeholder="Search movies by title…"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Search movies"
          />
          {draft && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                setDraft("");
                onSearch("");
              }}
            >
              ×
            </button>
          )}
        </form>

        <button
          type="button"
          className={`watchlist-toggle ${showingWatchlist ? "active" : ""}`}
          onClick={onShowWatchlist}
          aria-label="Toggle watchlist view"
        >
          <span aria-hidden="true">★</span>
          <span>Watchlist</span>
          {watchlistCount > 0 && (
            <span className="watchlist-count">{watchlistCount}</span>
          )}
        </button>
      </div>
    </header>
  );
}

export default Header;
