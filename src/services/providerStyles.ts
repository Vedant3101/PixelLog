// Brand colors for known streaming providers — used as a fallback when no
// TMDB logo path is available, and for the colored ring around the logo tile.

const PROVIDER_STYLES: Record<string, { color: string; abbr: string }> = {
  netflix: { color: "#E50914", abbr: "N" },
  "netflix kids": { color: "#E50914", abbr: "N" },
  "amazon prime video": { color: "#00A8E1", abbr: "PV" },
  "prime video": { color: "#00A8E1", abbr: "PV" },
  "disney plus": { color: "#0E47A1", abbr: "D+" },
  "disney+": { color: "#0E47A1", abbr: "D+" },
  hulu: { color: "#1CE783", abbr: "H" },
  max: { color: "#0033CC", abbr: "M" },
  "hbo max": { color: "#9B59B6", abbr: "HBO" },
  hbo: { color: "#9B59B6", abbr: "HBO" },
  "apple tv plus": { color: "#111111", abbr: "tv+" },
  "apple tv+": { color: "#111111", abbr: "tv+" },
  "apple tv": { color: "#111111", abbr: "tv" },
  "paramount plus": { color: "#0064FF", abbr: "P+" },
  "paramount+": { color: "#0064FF", abbr: "P+" },
  paramount: { color: "#0064FF", abbr: "P" },
  peacock: { color: "#FA6400", abbr: "Pk" },
  "peacock premium": { color: "#FA6400", abbr: "Pk" },
  crunchyroll: { color: "#F47521", abbr: "CR" },
  "youtube tv": { color: "#FF0000", abbr: "YT" },
  youtube: { color: "#FF0000", abbr: "YT" },
  "google play movies": { color: "#34A853", abbr: "GP" },
  "google play": { color: "#34A853", abbr: "GP" },
  vudu: { color: "#3399FF", abbr: "VU" },
  fandango: { color: "#FF7B00", abbr: "FA" },
  "fandango at home": { color: "#FF7B00", abbr: "FH" },
  microsoft: { color: "#00A4EF", abbr: "MS" },
  "microsoft store": { color: "#00A4EF", abbr: "MS" },
  showtime: { color: "#FF0000", abbr: "ST" },
  starz: { color: "#000000", abbr: "SZ" },
  "amc plus": { color: "#A50026", abbr: "A+" },
  "amc+": { color: "#A50026", abbr: "A+" },
  shudder: { color: "#3D004A", abbr: "SH" },
  mubi: { color: "#000000", abbr: "MU" },
  tubi: { color: "#FA382F", abbr: "TU" },
  "the criterion channel": { color: "#000000", abbr: "CC" },
  "criterion channel": { color: "#000000", abbr: "CC" },
  pluto: { color: "#FFCB04", abbr: "Pl" },
  "pluto tv": { color: "#FFCB04", abbr: "Pl" },
  "freevee": { color: "#21D4FD", abbr: "FV" },
  kanopy: { color: "#85B5C2", abbr: "Kp" },
  hoopla: { color: "#1F3A93", abbr: "Hp" },
  plex: { color: "#E5A00D", abbr: "Px" },
  "plex player": { color: "#E5A00D", abbr: "Px" },
};

const FALLBACK_PALETTE = [
  "#4F46E5",
  "#0EA5E9",
  "#10B981",
  "#F97316",
  "#E11D48",
  "#A855F7",
  "#EC4899",
  "#14B8A6",
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getProviderStyle(name: string): {
  color: string;
  abbr: string;
} {
  const key = name.toLowerCase().trim();
  if (PROVIDER_STYLES[key]) return PROVIDER_STYLES[key];

  // Try a looser match
  for (const known of Object.keys(PROVIDER_STYLES)) {
    if (key.includes(known) || known.includes(key)) {
      return PROVIDER_STYLES[known];
    }
  }

  const color = FALLBACK_PALETTE[hashString(key) % FALLBACK_PALETTE.length];
  const abbr = name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return { color, abbr: abbr || "?" };
}
