import { Movie } from "../types";
import MovieCard from "./MovieCard";

type MovieListProps = {
  movies: Movie[];
  selectedGenres: string[];
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onLoadMore: () => void;
  onSelectMovie: (movieId: string) => void;
  searchQuery?: string;
  showingWatchlist?: boolean;
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
};

function SkeletonCard() {
  return (
    <article className="movie-card skeleton-card" aria-hidden="true">
      <div className="poster-block skeleton-block" />
      <div className="movie-details">
        <div className="skeleton-line skeleton-line--lg" />
        <div className="skeleton-line skeleton-line--sm" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-line skeleton-line--sm" />
      </div>
    </article>
  );
}

function MovieList({
  movies,
  selectedGenres,
  isLoading,
  error,
  page,
  totalPages,
  onLoadMore,
  onSelectMovie,
  searchQuery,
  showingWatchlist,
  isInWatchlist,
  onToggleWatchlist,
}: MovieListProps) {
  const showEmptyLoading = isLoading && movies.length === 0;
  const canLoadMore = page < totalPages && !isLoading && !showingWatchlist;

  const headline = showingWatchlist
    ? "Your watchlist"
    : searchQuery
      ? `Search results for "${searchQuery}"`
      : "Recommended movies";

  const subline = showingWatchlist
    ? `You have ${movies.length} saved movie${movies.length === 1 ? "" : "s"}.`
    : searchQuery
      ? `Showing ${movies.length} title${movies.length === 1 ? "" : "s"} that match your search.`
      : selectedGenres.length > 0
        ? `Showing ${movies.length} movie${movies.length === 1 ? "" : "s"} that match ${selectedGenres.join(", ")} genres.`
        : `Showing ${movies.length} popular movies across all genres.`;

  return (
    <div className="panel content-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">
            {showingWatchlist ? "Saved" : searchQuery ? "Search" : "Results"}
          </p>
          <h2>{headline}</h2>
          <p className="panel-copy">{subline}</p>
        </div>
      </div>

      {showEmptyLoading ? (
        <div className="movie-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      ) : movies.length === 0 ? (
        <div className="empty-state">
          <h3>
            {showingWatchlist
              ? "Your watchlist is empty"
              : searchQuery
                ? "No results"
                : "No matches found"}
          </h3>
          <p>
            {showingWatchlist
              ? "Tap ★ on any movie card to save it for later."
              : searchQuery
                ? "Try a different title or clear the search."
                : "Try selecting fewer genres, widening the year range, or clearing filters."}
          </p>
        </div>
      ) : (
        <>
          <div className="movie-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onSelect={() => onSelectMovie(movie.id)}
                isInWatchlist={isInWatchlist(movie.id)}
                onToggleWatchlist={() => onToggleWatchlist(movie.id)}
              />
            ))}
            {isLoading &&
              Array.from({ length: 2 }).map((_, index) => (
                <SkeletonCard key={`loading-${index}`} />
              ))}
          </div>

          {canLoadMore && (
            <div className="pagination-toolbar">
              <button
                type="button"
                className="pagination-button"
                onClick={onLoadMore}
              >
                Load more
              </button>
              <span className="pagination-info">
                Page {page} of {totalPages.toLocaleString()}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MovieList;
