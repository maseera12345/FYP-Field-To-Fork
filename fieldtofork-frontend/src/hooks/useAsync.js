import { useCallback, useEffect, useState } from "react";

/** const { data, loading, error, reload, setData } = useAsync(() => service.listCrops(), []) */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });

  const run = useCallback(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: "" }));
    fn()
      .then((data) => active && setState({ data, loading: false, error: "" }))
      .catch((err) => active && setState({ data: null, loading: false, error: err.message || "Something went wrong" }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => run(), [run]);
  const setData = (updater) => setState((s) => ({ ...s, data: typeof updater === "function" ? updater(s.data) : updater }));
  return { ...state, reload: run, setData };
}
