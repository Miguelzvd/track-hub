import { useQueries } from "@tanstack/react-query";
import { fetchTracking } from "../services/api";
import { deriveCategory, deriveStatus } from "../utils/tracking";
import type { SavedCode, TrackingRow } from "../types";

export function useTrackings(codes: SavedCode[]) {
  const results = useQueries({
    queries: codes.map((saved) => ({
      queryKey: ["tracking", saved.codigo],
      queryFn: () => fetchTracking(saved.codigo),
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 min
    })),
  });

  const rows: TrackingRow[] = codes.map((saved, i) => {
    const q = results[i];
    const result = q.data;
    const isError = q.isError;
    return {
      saved,
      result,
      status: isError ? "ERROR" : deriveStatus(result),
      category: deriveCategory(result),
      isLoading: q.isLoading,
      isError,
    };
  });

  const isLoading = results.some((r) => r.isLoading);

  return { rows, isLoading };
}
