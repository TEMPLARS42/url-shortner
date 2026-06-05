import { useState, useCallback } from "react";
import { urlsApi } from "../api/client";

export function useUrls() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUrls = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await urlsApi.list();
      setUrls(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createUrl = useCallback(async (payload) => {
    const newUrl = await urlsApi.shorten(payload);
    setUrls((prev) => [newUrl, ...prev]);
    return newUrl;
  }, []);

  const removeUrl = useCallback(async (shortCode) => {
    await urlsApi.delete(shortCode);
    setUrls((prev) => prev.filter((u) => u.short_code !== shortCode));
  }, []);

  return { urls, loading, error, fetchUrls, createUrl, removeUrl };
}
