import { useCallback, useState } from "react";

// Keeps the last scans in the browser (localStorage) so the history works without a backend.
// TODO (backend phase): load/save through GET/POST /api/disease/history instead.
const KEY = "f2f-scan-history";
const MAX = 8;

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export function useScanHistory() {
  const [items, setItems] = useState(read);

  const persist = (next) => {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage full or blocked: keep in memory only */
    }
  };

  const add = useCallback((entry) => persist([entry, ...read().filter((e) => e.id !== entry.id)].slice(0, MAX)), []);
  const remove = useCallback((id) => persist(read().filter((e) => e.id !== id)), []);
  const clear = useCallback(() => persist([]), []);
  return { items, add, remove, clear };
}
