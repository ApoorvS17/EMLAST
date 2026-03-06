import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useSchedule(eventId: number) {
  return useQuery({
    queryKey: [api.schedule.list.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.schedule.list.path, { eventId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch schedule");
      return api.schedule.list.responses[200].parse(await res.json());
    },
    enabled: !!eventId,
  });
}

export function useCreateScheduleItem(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.schedule.create.input>) => {
      const url = buildUrl(api.schedule.create.path, { eventId });
      const res = await fetch(url, {
        method: api.schedule.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create schedule item");
      return api.schedule.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.schedule.list.path, eventId] }),
  });
}

export function useSafetyGuidelines(eventId: number) {
  return useQuery({
    queryKey: [api.safetyGuidelines.list.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.safetyGuidelines.list.path, { eventId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch safety guidelines");
      return api.safetyGuidelines.list.responses[200].parse(await res.json());
    },
    enabled: !!eventId,
  });
}

export function useCreateSafetyGuideline(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.safetyGuidelines.create.input>) => {
      const url = buildUrl(api.safetyGuidelines.create.path, { eventId });
      const res = await fetch(url, {
        method: api.safetyGuidelines.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create guideline");
      return api.safetyGuidelines.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.safetyGuidelines.list.path, eventId] }),
  });
}
