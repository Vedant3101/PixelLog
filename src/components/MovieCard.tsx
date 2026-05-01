import { MouseEvent } from "react";
import { Movie } from "../types";
import { getTmdbPosterUrl } from "../services/tmdb";

type MovieCardProps = {
  movie: Movie;
  onSelect?: () => void;
  isInWatchlist?: boolean;
  onToggleWatchlist?: () => void;
};

function formatRating(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    return null;
  }
  return value.toFixed(1);
}

function formatVoteCount(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k votes`;
  return `${value} votes`;
}

function MovieCard({
  movie,
  onSelect,
  isInWatchlist,
  onToggleWatchlist,
}: MovieCardProps) {
  const posterUrl = movie.posterPath
    ? getTmdbPosterUrl(movie.posterPath)
    : undefined;
  const rating = formatRating(movie.voteAverage);
  const voteCountLabel = formatVoteCount(movie.voteCount);

  const handleWatchlistClick = (event: MouseEvent) => {
    event.stopPropagation();
    onToggleWatchlist?.();
  };

  return (
    <article
      className={`movie-card${onSelect ? " clickable" : ""}`}
      onClick={onSelect}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(event) => {
        if (onSelect && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <div
        className="poster-block"
        style={{ backgroundColor: movie.posterColor ?? "#0f172a" }}
      >
        {posterUrl ? (
          <img src={posterUrl} alt={`${movie.title} poster`} loading="lazy" />
        ) : (
          <span className="poster-label">
            {movie.title.split(" ").slice(0, 2).join(" ")}
          </span>
        )}
        {rating && (
          <span className="poster-rating" title={voteCountLabel ?? undefined}>
            <span aria-hidden="true">★</span> {rating}
          </span>
        )}
        {onToggleWatchlist && (
          <button
            type="button"
            className={`watchlist-pill ${isInWatchlist ? "saved" : ""}`}
            onClick={handleWatchlistClick}
            aria-label={
              isInWatchlist ? "Remove from watchlist" : "Add to watchlist"
            }
            aria-pressed={isInWatchlist}
          >
            {isInWatchlist ? "★ Saved" : "+ Watchlist"}
          </button>
        )}
      </div>
      <div className="movie-details">
        <div className="movie-heading">
          <div>
            <h3>{movie.title}</h3>
            <p className="subtle-text">
              {movie.year}
              {movie.runtime ? ` · ${movie.runtime}` : ""}
              {voteCountLabel ? ` · ${voteCountLabel}` : ""}
            </p>
          </div>
        </div>
        <p className="movie-synopsis">
          {movie.synopsis.length > 140
            ? `${movie.synopsis.slice(0, 140)}…`
            : movie.synopsis}
        </p>
        <div className="genre-row">
          {movie.genres.slice(0, 4).map((genre) => (
            <span key={genre} className="genre-chip">
              {genre}
            </span>
          ))}
        </div>
        {onSelect && (
          <p className="movie-click-hint">Tap to see full details →</p>
        )}
      </div>
    </article>
  );
}

export default MovieCard;
