import { useState, useCallback, useEffect } from "react";

export function usePersistentFilters<T extends Record<string, string>>(
  module: string,
  defaults: T
): [T, (key: keyof T, value: string) => void, () => void] {
  const storageKey = `erp-filters-${module}`;

  const [filters, setFilters] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) return { ...defaults, ...JSON.parse(stored) };
    } catch {}
    return defaults;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(filters));
    } catch {}
  }, [filters, storageKey]);

  const setFilter = useCallback((key: keyof T, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaults);
    try { localStorage.removeItem(storageKey); } catch {}
  }, [storageKey]);

  return [filters, setFilter, clearFilters];
}

export function useRowDensity(module: string): ["compact" | "comfortable", (d: "compact" | "comfortable") => void] {
  const key = `erp-density-${module}`;
  const [density, setDensity] = useState<"compact" | "comfortable">(() => {
    try {
      return (localStorage.getItem(key) as "compact" | "comfortable") || "comfortable";
    } catch {
      return "comfortable";
    }
  });

  const update = useCallback(
    (d: "compact" | "comfortable") => {
      setDensity(d);
      try {
        localStorage.setItem(key, d);
      } catch {}
    },
    [key]
  );

  return [density, update];
}
