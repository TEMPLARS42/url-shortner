import { useState, useCallback } from "react";
import { analyticsApi } from "../api/client";

export function useAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async (shortCode) => {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const result = await analyticsApi.get(shortCode);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, loading, error, fetchAnalytics, reset };
}
