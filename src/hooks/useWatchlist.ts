import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "pickflix:watchlist";

function readStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function useWatchlist() {
  const [ids, setIds] = useState<string[]>(() => readStorage());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* ignore quota errors */
    }
  }, [ids]);

  const isInWatchlist = useCallback(
    (id: string) => ids.includes(id),
    [ids],
  );

  const toggle = useCallback((id: string) => {
    setIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }, []);

  const clear = useCallback(() => setIds([]), []);

  return {
    ids,
    isInWatchlist,
    toggle,
    clear,
    count: ids.length,
  };
}
