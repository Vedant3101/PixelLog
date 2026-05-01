import { useState } from "react";
import { MovieDetail as MovieDetailType, StreamingPlatform } from "../types";
import {
  getTmdbBackdropUrl,
  getTmdbLogoUrl,
  getTmdbPosterUrl,
  getTmdbProfileUrl,
} from "../services/tmdb";
import { getProviderStyle } from "../services/providerStyles";

type MovieDetailProps = {
  movie: MovieDetailType;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  isInWatchlist: boolean;
  onToggleWatchlist: () => void;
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

function ProviderTile({ provider }: { provider: StreamingPlatform }) {
  const style = getProviderStyle(provider.name);
  const logoUrl = provider.logoPath
    ? getTmdbLogoUrl(provider.logoPath)
    : undefined;

  const inner = (
    <div className="provider-tile" style={{ borderColor: style.color }}>
      <div
        className="provider-logo"
        style={{ background: logoUrl ? "#fff" : style.color }}
      >
        {logoUrl ? (
          <img src={logoUrl} alt={`${provider.name} logo`} loading="lazy" />
        ) : (
          <span>{style.abbr}</span>
        )}
      </div>
      <div className="provider-meta">
        <span className="provider-name">{provider.name}</span>
        {provider.type && (
          <span className="provider-type">{provider.type}</span>
        )}
      </div>
    </div>
  );

  if (provider.url) {
    return (
      <a
        className="provider-link"
        href={provider.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Watch on ${provider.name}`}
      >
        {inner}
      </a>
    );
  }
  return inner;
}

function MovieDetail({
  movie,
  isLoading,
  error,
  onBack,
  isInWatchlist,
  onToggleWatchlist,
}: MovieDetailProps) {
  const [showTrailer, setShowTrailer] = useState(false);

  const posterUrl = movie.posterPath
    ? getTmdbPosterUrl(movie.posterPath)
    : undefined;
  const backdropUrl = movie.backdropPath
    ? getTmdbBackdropUrl(movie.backdropPath)
    : undefined;
  const rating = formatRating(movie.voteAverage);
  const voteLabel = formatVoteCount(movie.voteCount);

  return (
    <div className="panel content-card movie-detail-card">
      <div className="detail-header">
        <button type="button" className="back-button" onClick={onBack}>
          ← Back to movies
        </button>
        <div className="detail-header-actions">
          {movie.trailerKey && (
            <button
              type="button"
              className="trailer-button"
              onClick={() => setShowTrailer(true)}
            >
              ▶ Watch trailer
            </button>
          )}
          <button
            type="button"
            className={`watchlist-pill ${isInWatchlist ? "saved" : ""}`}
            onClick={onToggleWatchlist}
            aria-pressed={isInWatchlist}
          >
            {isInWatchlist ? "★ In watchlist" : "+ Add to watchlist"}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="empty-state">
          <h3>Loading movie details...</h3>
          <p>Fetching full description, providers, and cast.</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {backdropUrl && (
            <div
              className="detail-backdrop"
              style={{ backgroundImage: `url(${backdropUrl})` }}
              aria-hidden="true"
            >
              <div className="detail-backdrop-veil" />
            </div>
          )}

          <div className="detail-grid">
            <div className="detail-poster">
              {posterUrl ? (
                <img src={posterUrl} alt={`${movie.title} poster`} />
              ) : (
                <div className="poster-placeholder">No poster available</div>
              )}
            </div>
            <div className="detail-info">
              <p className="eyebrow">Movie details</p>
              <h2>{movie.title}</h2>
              {movie.tagline && <p className="tagline">"{movie.tagline}"</p>}
              <p className="subtle-text">
                {movie.year}
                {movie.runtime ? ` · ${movie.runtime}` : ""}
                {movie.director ? ` · Directed by ${movie.director}` : ""}
              </p>
              {rating && (
                <div className="detail-rating">
                  <span className="rating-badge-large">★ {rating}</span>
                  {voteLabel && <span className="vote-count">{voteLabel}</span>}
                </div>
              )}
              <div className="genre-row">
                {movie.genres.map((genre) => (
                  <span key={genre} className="genre-chip">
                    {genre}
                  </span>
                ))}
              </div>
              <div className="detail-copy">
                <h3>Synopsis</h3>
                <p>{movie.synopsis}</p>
              </div>

              <div className="detail-copy">
                <h3>
                  Available on{" "}
                  <span className="region-badge">{movie.watchRegion}</span>
                </h3>
                {movie.providerGroups.length > 0 ? (
                  <div className="provider-groups">
                    {movie.providerGroups.map((group) => (
                      <div className="provider-group" key={group.type}>
                        <p className="provider-group-label">{group.label}</p>
                        <div className="provider-tiles">
                          {group.providers.map((provider) => (
                            <ProviderTile
                              key={`${group.type}-${provider.providerId ?? provider.name}`}
                              provider={provider}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                    <p className="provider-source">
                      Streaming availability may vary by region.
                    </p>
                  </div>
                ) : (
                  <p>No streaming provider information is available.</p>
                )}
              </div>

              {movie.cast.length > 0 && (
                <div className="detail-copy">
                  <h3>Top cast</h3>
                  <div className="cast-row">
                    {movie.cast.map((member) => (
                      <div className="cast-card" key={member.id}>
                        <div className="cast-photo">
                          {member.profilePath ? (
                            <img
                              src={getTmdbProfileUrl(member.profilePath)}
                              alt={member.name}
                              loading="lazy"
                            />
                          ) : (
                            <div className="cast-initial">
                              {member.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <p className="cast-name">{member.name}</p>
                        <p className="cast-character">{member.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {showTrailer && movie.trailerKey && (
        <div
          className="trailer-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Movie trailer"
          onClick={() => setShowTrailer(false)}
        >
          <div
            className="trailer-frame"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="trailer-close"
              aria-label="Close trailer"
              onClick={() => setShowTrailer(false)}
            >
              ×
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${movie.trailerKey}?autoplay=1`}
              title={`${movie.title} trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default MovieDetail;
