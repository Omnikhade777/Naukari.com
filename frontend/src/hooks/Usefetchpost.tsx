import { useEffect, useState } from "react";
import { api, message } from "../Config";
import axios from "axios";

export default function useFetch<T>(url: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setData(undefined);
    setError("");
    api
      .get<T>(url, { signal: controller.signal })
      .then((response) => setData(response.data))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        if (
          url.startsWith("/candidatefeatures/filterjobs?") &&
          err.response?.status === 400
        )
          setData(undefined);
        else if (
          url.endsWith("/recomendedjobs") &&
          err.response?.status === 404
        )
          setError("Create your profile to see recommendations.");
        else setError(message(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [url, version]);
  return { data, loading, error, retry: () => setVersion((v) => v + 1) };
}
