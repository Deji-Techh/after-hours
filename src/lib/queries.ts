import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAgent, fetchAsset, fetchRadar, fetchTape, runScan } from "./api";

export function useRadar() {
  return useQuery({
    queryKey: ["radar"],
    queryFn: fetchRadar,
    refetchInterval: 60_000,
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

export function useAgent() {
  return useQuery({
    queryKey: ["agent"],
    queryFn: fetchAgent,
    refetchInterval: 60_000,
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

export function useAsset(id: string | undefined) {
  return useQuery({
    queryKey: ["asset", id],
    queryFn: () => fetchAsset(id as string),
    enabled: Boolean(id),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

export function useTape() {
  return useQuery({
    queryKey: ["tape"],
    queryFn: fetchTape,
    refetchInterval: 60_000,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useRunScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runScan,
    onSuccess: (data) => {
      queryClient.setQueryData(["agent"], data);
      queryClient.setQueryData(["radar"], data);
      void queryClient.invalidateQueries({ queryKey: ["asset"] });
      void queryClient.invalidateQueries({ queryKey: ["tape"] });
    },
  });
}
