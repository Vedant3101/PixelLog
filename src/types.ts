export type Movie = {
  id: string;
  title: string;
  year: number | string;
  genres: string[];
  runtime?: string;
  synopsis: string;
  posterPath?: string;
  posterColor?: string;
  voteAverage?: number;
  voteCount?: number;
  backdropPath?: string;
};

export type StreamingPlatform = {
  name: string;
  url?: string;
  type?: string;
  logoPath?: string;
  providerId?: number;
};

export type ProviderType = "stream" | "rent" | "buy" | "free" | "ads";

export type ProviderGroup = {
  type: ProviderType;
  label: string;
  providers: StreamingPlatform[];
};

export type CastMember = {
  id: number;
  name: string;
  character: string;
  profilePath?: string;
};

export type MovieDetail = {
  id: string;
  title: string;
  year: number | string;
  genres: string[];
  runtime?: string;
  synopsis: string;
  posterPath?: string;
  backdropPath?: string;
  platforms: StreamingPlatform[];
  providerGroups: ProviderGroup[];
  voteAverage?: number;
  voteCount?: number;
  tagline?: string;
  trailerKey?: string;
  watchRegion: string;
  cast: CastMember[];
  director?: string;
};
