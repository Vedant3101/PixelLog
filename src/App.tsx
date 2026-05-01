import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import GenreSelector from "./components/GenreSelector";
import MovieList from "./components/MovieList";
import MovieDetail from "./components/MovieDetail";
import { Movie, MovieDetail as MovieDetailType } from "./types";
import {
  discoverTmdbMovies,
  fetchTmdbGenres,
  fetchTmdbMovieDetails,
  searchTmdbMovies,
  SortOption,
  TmdbGenre,
} from "./services/tmdb";
import { useWatchlist } from "./hooks/useWatchlist";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_MIN = 1950;
const YEAR_MAX = CURRENT_YEAR;

function App() {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [genres, setGenres] = useState<TmdbGenre[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<MovieDetailType | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("popularity.desc");
  const [yearRange, setYearRange] = useState<{ min: number; max: number }>({
    min: 2000,
    max: YEAR_MAX,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [showingWatchlist, setShowingWatchlist] = useState(false);
  const [watchlistMovies, setWatchlistMovies] = useState<Movie[]>([]);

  const watchlist = useWatchlist();

  useEffect(() => {
    async function loadGenres() {
      try {
        setError(null);
        const genreList = await fetchTmdbGenres();
        setGenres(genreList);
      } catch (err) {
        setError(
          "Unable to load genres. Check your API key or network connection.",
        );
      }
    }

    loadGenres();
  }, []);

  const selectedGenreIds = useMemo(() => {
    return selectedGenres
      .map((genreName) => genres.find((genre) => genre.name === genreName))
      .filter((genre): genre is TmdbGenre => Boolean(genre))
      .map((genre) => genre.id);
  }, [genres, selectedGenres]);

  const genreMap = useMemo(
    () =>
      Object.fromEntries(
        genres.map((genre) => [genre.id, genre.name]),
      ) as Record<number, string>,
    [genres],
  );

  // Reset page when filters/search change
  useEffect(() => {
    setPage(1);
  }, [selectedGenreIds.join(","), sortBy, yearRange.min, yearRange.max, searchQuery]);

  useEffect(() => {
    if (showingWatchlist) return;
    if (genres.length === 0) return;

    async function loadMovies() {
      if (page === 1) {
        setMovies([]);
      }
      setLoading(true);
      setError(null);

      try {
        const result = searchQuery.trim()
          ? await searchTmdbMovies(searchQuery.trim(), page, genreMap)
          : await discoverTmdbMovies(
              page,
              selectedGenreIds,
              genreMap,
              sortBy,
              yearRange,
            );
        setMovies((current) =>
          page === 1 ? result.movies : [...current, ...result.movies],
        );
        setTotalPages(result.totalPages);
      } catch (err) {
        setError(
          "Unable to load movies. Please verify the API key in .env.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadMovies();
  }, [
    selectedGenreIds,
    genreMap,
    page,
    sortBy,
    yearRange.min,
    yearRange.max,
    searchQuery,
    showingWatchlist,
    genres.length,
  ]);

  // Load watchlist movies when toggled on or watchlist changes
  useEffect(() => {
    if (!showingWatchlist) return;
    let cancelled = false;

    async function loadWatchlistMovies() {
      if (watchlist.ids.length === 0) {
        setWatchlistMovies([]);
        return;
      }
      setLoading(true);
      try {
        const detailed = await Promise.all(
          watchlist.ids.map((id) => fetchTmdbMovieDetails(id).catch(() => null)),
        );
        if (cancelled) return;
        const mapped: Movie[] = detailed
          .filter((m): m is MovieDetailType => Boolean(m))
          .map((m) => ({
            id: m.id,
            title: m.title,
            year: m.year,
            genres: m.genres,
            runtime: m.runtime,
            synopsis: m.synopsis,
            posterPath: m.posterPath,
            voteAverage: m.voteAverage,
            voteCount: m.voteCount,
            backdropPath: m.backdropPath,
          }));
        setWatchlistMovies(mapped);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWatchlistMovies();
    return () => {
      cancelled = true;
    };
  }, [showingWatchlist, watchlist.ids]);

  useEffect(() => {
    async function loadMovieDetails() {
      if (!selectedMovieId) {
        setSelectedMovie(null);
        return;
      }
      setDetailLoading(true);
      setDetailError(null);
      try {
        const detail = await fetchTmdbMovieDetails(selectedMovieId);
        setSelectedMovie(detail);
      } catch (err) {
        setDetailError("Unable to load movie details. Please try again.");
      } finally {
        setDetailLoading(false);
      }
    }

    loadMovieDetails();
  }, [selectedMovieId]);

  const genreNames = useMemo(() => genres.map((genre) => genre.name), [genres]);

  const displayedMovies = showingWatchlist ? watchlistMovies : movies;

  return (
    <div className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearch={(value) => {
          setSearchQuery(value);
          setShowingWatchlist(false);
          setSelectedMovieId(null);
        }}
        watchlistCount={watchlist.count}
        onShowWatchlist={() => {
          setShowingWatchlist((current) => !current);
          setSelectedMovieId(null);
        }}
        showingWatchlist={showingWatchlist}
      />
      <main className="main-grid">
        <aside className="sidebar-panel">
          <GenreSelector
            genres={genreNames}
            selectedGenres={selectedGenres}
            onGenreToggle={(genre) => {
              setSelectedGenres((current) =>
                current.includes(genre)
                  ? current.filter((item) => item !== genre)
                  : [...current, genre],
              );
              setShowingWatchlist(false);
            }}
            onClear={() => {
              setSelectedGenres([]);
              setSearchQuery("");
              setSortBy("popularity.desc");
              setYearRange({ min: 2000, max: YEAR_MAX });
              setShowingWatchlist(false);
            }}
            sortBy={sortBy}
            onSortChange={(value) => {
              setSortBy(value);
              setShowingWatchlist(false);
            }}
            yearMin={YEAR_MIN}
            yearMax={YEAR_MAX}
            yearRange={yearRange}
            onYearChange={(range) => {
              setYearRange(range);
              setShowingWatchlist(false);
            }}
          />
        </aside>

        <section className="content-panel">
          {selectedMovieId ? (
            selectedMovie ? (
              <MovieDetail
                movie={selectedMovie}
                isLoading={detailLoading}
                error={detailError}
                onBack={() => setSelectedMovieId(null)}
                isInWatchlist={watchlist.isInWatchlist(selectedMovie.id)}
                onToggleWatchlist={() => watchlist.toggle(selectedMovie.id)}
              />
            ) : (
              <div className="panel content-card">
                <div className="empty-state">
                  <h3>
                    {detailError ? "Something went wrong" : "Loading details..."}
                  </h3>
                  <p>
                    {detailError ??
                      "Fetching synopsis, providers, cast, and trailer."}
                  </p>
                </div>
              </div>
            )
          ) : (
            <MovieList
              movies={displayedMovies}
              selectedGenres={selectedGenres}
              isLoading={loading}
              error={error}
              page={page}
              totalPages={totalPages}
              onLoadMore={() =>
                setPage((current) => Math.min(current + 1, totalPages))
              }
              onSelectMovie={setSelectedMovieId}
              searchQuery={searchQuery.trim()}
              showingWatchlist={showingWatchlist}
              isInWatchlist={watchlist.isInWatchlist}
              onToggleWatchlist={watchlist.toggle}
            />
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default App;
               