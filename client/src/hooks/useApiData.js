import { useCallback, useEffect, useState } from "react";

export const useApiData = (loadData) => {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    loadData()
      .then((data) => {
        if (isActive) {
          setState({ data, error: null, isLoading: false });
        }
      })
      .catch((error) => {
        if (isActive) {
          setState({ data: null, error, isLoading: false });
        }
      });

    return () => {
      isActive = false;
    };
  }, [loadData, reloadCount]);

  const reload = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true }));
    setReloadCount((count) => count + 1);
  }, []);

  const setData = useCallback((data) => {
    setState((current) => ({ ...current, data }));
  }, []);

  return { ...state, reload, setData };
};
