import {
  CastMember,
  Movie,
  MovieDetail,
  ProviderGroup,
  ProviderType,
  StreamingPlatform,
} from "../types";

export type TmdbGenre = {
  id: number;
  name: string;
};

export type SortOption =
  | "popularity.desc"
  | "vote_average.desc"
  | "primary_release_date.desc"
  | "primary_release_date.asc"
  | "revenue.desc"
  | "title.asc";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const WATCHMODE_API_KEY = import.meta.env.VITE_WATCHMODE_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280";
const PROFILE_BASE_URL = "https://image.tmdb.org/t/p/w185";
const LOGO_BASE_URL = "https://image.tmdb.org/t/p/original";

const PROVIDER_TYPE_LABELS: Record<ProviderType, string> = {
  stream: "Stream",
  rent: "Rent",
  buy: "Buy",
  free: "Free",
  ads: "With Ads",
};

function requireApiKey(): string {
  if (!API_KEY) {
    throw new Error(
      "Missing VITE_TMDB_API_KEY in environment. Create a .env file with your TMDB API key.",
    );
  }
  return API_KEY;
}

function hasWatchmode(): boolean {
  return Boolean(WATCHMODE_API_KEY);
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Movie data fetch failed (${response.status}): ${text}`);
  }
  return response.json();
}

export async function fetchTmdbGenres(): Promise<TmdbGenre[]> {
  const apiKey = requireApiKey();
  const url = `${BASE_URL}/genre/movie/list?api_key=${apiKey}&language=en-US`;
  const data = await fetchJson<{ genres: TmdbGenre[] }>(url);
  return data.genres;
}

type TmdbDiscoverResult = {
  id: number;
  title: string;
  release_date: string;
  genre_ids: number[];
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
};

function mapDiscoverItem(
  item: TmdbDiscoverResult,
  genreMap: Record<number, string>,
): Movie {
  return {
    id: item.id.toString(),
    title: item.title,
    year: item.release_date ? Number(item.release_date.slice(0, 4)) : "Unknown",
    genres: item.genre_ids.map((id) => genreMap[id] ?? "Unknown"),
    synopsis: item.overview || "No synopsis available.",
    posterPath: item.poster_path ?? undefined,
    backdropPath: item.backdrop_path ?? undefined,
    voteAverage: item.vote_average,
    voteCount: item.vote_count,
    posterColor: "#0f172a",
  };
}

export async function discoverTmdbMovies(
  page: number,
  genreIds: number[],
  genreMap: Record<number, string>,
  sortBy: SortOption = "popularity.desc",
  yearRange?: { min: number; max: number },
): Promise<{ movies: Movie[]; totalPages: number }> {
  const apiKey = requireApiKey();
  const url = new URL(`${BASE_URL}/discover/movie`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");
  url.searchParams.set("sort_by", sortBy);
  url.searchParams.set("include_adult", "false");
  url.searchParams.set("include_video", "false");
  url.searchParams.set("page", String(page));
  url.searchParams.set("vote_count.gte", "20");
  url.searchParams.set("with_original_language", "en");

  if (genreIds.length > 0) {
    url.searchParams.set("with_genres", genreIds.join(","));
  }

  if (yearRange) {
    url.searchParams.set(
      "primary_release_date.gte",
      `${yearRange.min}-01-01`,
    );
    url.searchParams.set(
      "primary_release_date.lte",
      `${yearRange.max}-12-31`,
    );
  }

  const discover = await fetchJson<{
    page: number;
    total_pages: number;
    results: TmdbDiscoverResult[];
  }>(url.toString());

  const movies = discover.results.map((item) => mapDiscoverItem(item, genreMap));
  return { movies, totalPages: discover.total_pages };
}

export async function searchTmdbMovies(
  query: string,
  page: number,
  genreMap: Record<number, string>,
): Promise<{ movies: Movie[]; totalPages: number }> {
  const apiKey = requireApiKey();
  const url = new URL(`${BASE_URL}/search/movie`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");
  url.searchParams.set("query", query);
  url.searchParams.set("include_adult", "false");
  url.searchParams.set("page", String(page));

  const result = await fetchJson<{
    total_pages: number;
    results: TmdbDiscoverResult[];
  }>(url.toString());

  const movies = result.results.map((item) => mapDiscoverItem(item, genreMap));
  return { movies, totalPages: result.total_pages };
}

type TmdbWatchProvider = {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
};

type TmdbWatchProvidersResponse = {
  results: Record<
    string,
    {
      link?: string;
      flatrate?: TmdbWatchProvider[];
      rent?: TmdbWatchProvider[];
      buy?: TmdbWatchProvider[];
      free?: TmdbWatchProvider[];
      ads?: TmdbWatchProvider[];
    }
  >;
};

async function fetchTmdbWatchProviders(
  movieId: string,
  region: string,
): Promise<{ groups: ProviderGroup[]; tmdbLink?: string }> {
  const apiKey = requireApiKey();
  const data = await fetchJson<TmdbWatchProvidersResponse>(
    `${BASE_URL}/movie/${movieId}/watch/providers?api_key=${apiKey}`,
  );

  const regional =
    data.results[region] ?? data.results.US ?? Object.values(data.results)[0];

  if (!regional) {
    return { groups: [] };
  }

  const buildPlatforms = (
    list: TmdbWatchProvider[] | undefined,
  ): StreamingPlatform[] => {
    if (!list) return [];
    return list.map((provider) => ({
      name: provider.provider_name,
      logoPath: provider.logo_path ?? undefined,
      providerId: provider.provider_id,
      url: regional.link,
    }));
  };

  const groups: ProviderGroup[] = [];
  const orderedTypes: ProviderType[] = ["stream", "free", "ads", "rent", "buy"];
  const providerListByType: Record<ProviderType, TmdbWatchProvider[] | undefined> = {
    stream: regional.flatrate,
    rent: regional.rent,
    buy: regional.buy,
    free: regional.free,
    ads: regional.ads,
  };

  for (const type of orderedTypes) {
    const providers = buildPlatforms(providerListByType[type]).map(
      (provider) => ({ ...provider, type: PROVIDER_TYPE_LABELS[type] }),
    );
    if (providers.length > 0) {
      groups.push({
        type,
        label: PROVIDER_TYPE_LABELS[type],
        providers,
      });
    }
  }

  return { groups, tmdbLink: regional.link };
}

type TmdbVideo = {
  key: string;
  site: string;
  type: string;
  official: boolean;
  size?: number;
  published_at?: string;
};

async function fetchTmdbTrailerKey(movieId: string): Promise<string | undefined> {
  const apiKey = requireApiKey();
  const data = await fetchJson<{ results: TmdbVideo[] }>(
    `${BASE_URL}/movie/${movieId}/videos?api_key=${apiKey}&language=en-US`,
  );
  const youtube = data.results.filter((video) => video.site === "YouTube");
  const trailer =
    youtube.find((v) => v.type === "Trailer" && v.official) ??
    youtube.find((v) => v.type === "Trailer") ??
    youtube.find((v) => v.type === "Teaser") ??
    youtube[0];
  return trailer?.key;
}

type TmdbCreditsResponse = {
  cast: Array<{
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order: number;
  }>;
  crew: Array<{
    id: number;
    name: string;
    job: string;
    department: string;
  }>;
};

async function fetchTmdbCredits(
  movieId: string,
): Promise<{ cast: CastMember[]; director?: string }> {
  const apiKey = requireApiKey();
  const data = await fetchJson<TmdbCreditsResponse>(
    `${BASE_URL}/movie/${movieId}/credits?api_key=${apiKey}`,
  );
  const cast: CastMember[] = data.cast
    .slice(0, 8)
    .map((member) => ({
      id: member.id,
      name: member.name,
      character: member.character,
      profilePath: member.profile_path ?? undefined,
    }));
  const director = data.crew.find((member) => member.job === "Director")?.name;
  return { cast, director };
}

export async function fetchTmdbMovieDetails(
  movieId: string,
  region = "US",
): Promise<MovieDetail> {
  const apiKey = requireApiKey();
  const detail = await fetchJson<{
    id: number;
    title: string;
    release_date: string;
    genres: Array<{ id: number; name: string }>;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    runtime: number | null;
    imdb_id: string | null;
    tagline: string | null;
    vote_average: number;
    vote_count: number;
  }>(`${BASE_URL}/movie/${movieId}?api_key=${apiKey}&language=en-US`);

  const [providerData, trailerKey, credits] = await Promise.all([
    fetchTmdbWatchProviders(movieId, region).catch(() => ({ groups: [] })),
    fetchTmdbTrailerKey(movieId).catch(() => undefined),
    fetchTmdbCredits(movieId).catch(() => ({
      cast: [] as CastMember[],
      director: undefined as string | undefined,
    })),
  ]);

  let providerGroups = providerData.groups;
  let platforms: StreamingPlatform[] = providerGroups.flatMap(
    (group) => group.providers,
  );

  // Optional Watchmode enrichment for deep-link URLs (only if API key is set)
  if (hasWatchmode()) {
    try {
      const watchmodeProviders = await fetchWatchmodeProviders(
        detail.imdb_id,
        detail.title,
        detail.release_date
          ? Number(detail.release_date.slice(0, 4))
          : undefined,
      );
      // If TMDB returned no providers, fall back to Watchmode entirely.
      if (providerGroups.length === 0 && watchmodeProviders.length > 0) {
        const grouped: Record<ProviderType, StreamingPlatform[]> = {
          stream: [],
          rent: [],
          buy: [],
          free: [],
          ads: [],
        };
        watchmodeProviders.forEach((p) => {
          const t = mapWatchmodeType(p.type);
          grouped[t].push({ ...p, type: PROVIDER_TYPE_LABELS[t] });
        });
        providerGroups = (Object.keys(grouped) as ProviderType[])
          .filter((t) => grouped[t].length > 0)
          .map((t) => ({
            type: t,
            label: PROVIDER_TYPE_LABELS[t],
            providers: grouped[t],
          }));
        platforms = providerGroups.flatMap((g) => g.providers);
      } else if (watchmodeProviders.length > 0) {
        // Enrich existing TMDB provider rows with deep-link URLs from Watchmode.
        const byName = new Map(
          watchmodeProviders.map((p) => [normalizeProviderName(p.name), p]),
        );
        providerGroups = providerGroups.map((group) => ({
          ...group,
          providers: group.providers.map((provider) => {
            const match = byName.get(normalizeProviderName(provider.name));
            return match?.url ? { ...provider, url: match.url } : provider;
          }),
        }));
        platforms = providerGroups.flatMap((g) => g.providers);
      }
    } catch {
      // Silently ignore Watchmode failures — TMDB providers are still shown.
    }
  }

  return {
    id: detail.id.toString(),
    title: detail.title,
    year: detail.release_date
      ? Number(detail.release_date.slice(0, 4))
      : "Unknown",
    genres: detail.genres.map((genre) => genre.name),
    runtime: detail.runtime
      ? `${Math.floor(detail.runtime / 60)}h ${detail.runtime % 60}m`
      : undefined,
    synopsis: detail.overview || "No synopsis available.",
    posterPath: detail.poster_path ?? undefined,
    backdropPath: detail.backdrop_path ?? undefined,
    platforms,
    providerGroups,
    voteAverage: detail.vote_average,
    voteCount: detail.vote_count,
    tagline: detail.tagline ?? undefined,
    trailerKey,
    watchRegion: region,
    cast: credits.cast,
    director: credits.director,
  };
}

function mapWatchmodeType(raw?: string): ProviderType {
  if (!raw) return "stream";
  const value = raw.toLowerCase();
  if (value.includes("sub")) return "stream";
  if (value.includes("rent")) return "rent";
  if (value.includes("buy")) return "buy";
  if (value.includes("free")) return "free";
  if (value.includes("ad")) return "ads";
  return "stream";
}

function normalizeProviderName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(plus|premium|with ads|amazon|video)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

async function fetchWatchmodeTitleId(
  imdbId: string | null,
  title: string,
  year?: number,
): Promise<number | null> {
  const url = new URL("https://api.watchmode.com/v1/search/");
  url.searchParams.set("apiKey", WATCHMODE_API_KEY ?? "");
  url.searchParams.set("types", "movie");

  if (imdbId) {
    url.searchParams.set("search_field", "imdb_id");
    url.searchParams.set("search_value", imdbId);
    url.searchParams.set("search_type", "exact");
  } else {
    url.searchParams.set("search_field", "name");
    url.searchParams.set("search_value", title);
  }

  const result = await fetchJson<Record<string, any>>(url.toString());
  const entries = result.title_results ?? result.results ?? [];
  if (!Array.isArray(entries) || entries.length === 0) {
    return null;
  }

  const normalizedYear = year ? String(year) : undefined;
  const match = entries.find(
    (entry: any) => normalizedYear && String(entry.year) === normalizedYear,
  );

  return (match ?? entries[0])?.id ?? null;
}

export async function fetchWatchmodeProviders(
  imdbId: string | null,
  title: string,
  year?: number,
): Promise<StreamingPlatform[]> {
  if (!hasWatchmode()) return [];
  const watchmodeId = await fetchWatchmodeTitleId(imdbId, title, year);
  if (!watchmodeId) {
    return [];
  }

  const sources = await fetchJson<Array<Record<string, any>>>(
    `https://api.watchmode.com/v1/title/${watchmodeId}/sources/?apiKey=${WATCHMODE_API_KEY}`,
  );

  const platforms: StreamingPlatform[] = [];
  const seen = new Set<string>();
  sources.forEach((source) => {
    const name = source.name ?? source.source_name;
    const type = source.type ?? source.source_type;
    const url =
      source.web_url ??
      source.source_url ??
      source.url ??
      source.link ??
      source.streaming_url;
    if (!name) {
      return;
    }
    const dedupeKey = `${name}:${type}`;
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);

    platforms.push({
      name,
      type,
      url: typeof url === "string" ? url : undefined,
    });
  });

  return platforms;
}

export function getTmdbPosterUrl(posterPath: string) {
  return `${POSTER_BASE_URL}${posterPath}`;
}

export function getTmdbBackdropUrl(backdropPath: string) {
  return `${BACKDROP_BASE_URL}${backdropPath}`;
}

export function getTmdbProfileUrl(profilePath: string) {
  return `${PROFILE_BASE_URL}${profilePath}`;
}

export function getTmdbLogoUrl(logoPath: string) {
  return `${LOGO_BASE_URL}${logoPath}`;
}
