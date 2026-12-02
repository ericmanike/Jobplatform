"use client";

import { useCallback, useEffect, useState, type DependencyList } from "react";

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

/**
 * Runs an async loader whenever `deps` change and tracks its result.
 * While reloading, the previous `data` stays visible so the page doesn't flash empty.
 */
export function useAsync<T>(load: () => Promise<T>, deps: DependencyList) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{ key: string; data?: T; error?: string } | null>(null);
  const key = JSON.stringify([deps, version]);

  useEffect(() => {
    let active = true;
    load().then(
      (data) => {
        if (active) setState({ key, data });
      },
      (error) => {
        if (active) setState((previous) => ({ key, data: previous?.data, error: errorMessage(error) }));
      },
    );
    return () => {
      active = false;
    };
    // `key` already captures `deps`; `load` is recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const loading = state?.key !== key;

  return {
    data: state?.data,
    error: loading ? undefined : state?.error,
    loading,
    reload,
    /** Replace the loaded data locally, e.g. after an update succeeds. */
    setData: (data: T) => setState({ key, data }),
  };
}
