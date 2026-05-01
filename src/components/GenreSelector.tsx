import { SortOption } from "../services/tmdb";

type GenreSelectorProps = {
  genres: string[];
  selectedGenres: string[];
  onGenreToggle: (genre: string) => void;
  onClear: () => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  yearMin: number;
  yearMax: number;
  yearRange: { min: number; max: number };
  onYearChange: (range: { min: number; max: number }) => void;
};

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "popularity.desc", label: "Most popular" },
  { value: "vote_average.desc", label: "Top rated" },
  { value: "primary_release_date.desc", label: "Newest" },
  { value: "primary_release_date.asc", label: "Oldest" },
  { value: "revenue.desc", label: "Highest grossing" },
  { value: "title.asc", label: "Title (A–Z)" },
];

function GenreSelector({
  genres,
  selectedGenres,
  onGenreToggle,
  onClear,
  sortBy,
  onSortChange,
  yearMin,
  yearMax,
  yearRange,
  onYearChange,
}: GenreSelectorProps) {
  return (
    <div className="panel card">
      <h2>Find the right movie</h2>
      <p className="panel-copy">
        Pick one or more genres and tap any movie to view full details.
      </p>

      <div className="filter-group">
        <label className="filter-label" htmlFor="sort-select">
          Sort by
        </label>
        <select
          id="sort-select"
          className="select-input"
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value as SortOption)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <p className="filter-label">
          Release years <span className="year-label">{yearRange.min} – {yearRange.max}</span>
        </p>
        <div className="year-inputs">
          <input
            type="range"
            min={yearMin}
            max={yearMax}
            value={yearRange.min}
            onChange={(event) =>
              onYearChange({
                min: Math.min(Number(event.target.value), yearRange.max),
                max: yearRange.max,
              })
            }
            aria-label="Minimum year"
          />
          <input
            type="range"
            min={yearMin}
            max={yearMax}
            value={yearRange.max}
            onChange={(event) =>
              onYearChange({
                min: yearRange.min,
                max: Math.max(Number(event.target.value), yearRange.min),
              })
            }
            aria-label="Maximum year"
          />
        </div>
      </div>

      <div className="filter-group">
        <p className="filter-label">Genres</p>
        <div className="genre-grid">
          {genres.map((genre) => (
            <button
              key={genre}
              type="button"
              className={`genre-pill ${selectedGenres.includes(genre) ? "active" : ""}`}
              onClick={() => onGenreToggle(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      <button type="button" className="clear-button" onClick={onClear}>
        Reset filters
      </button>
    </div>
  );
}

export default GenreSelector;
