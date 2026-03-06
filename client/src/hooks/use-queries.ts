import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useAllQueries() {
  return useQuery({
    queryKey: [api.queries.listAll.path],
    queryFn: async () => {
      const res = await fetch(api.queries.listAll.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch all queries");
      return api.queries.listAll.responses[200].parse(await res.json());
    },
  });
}

export function useEventQueries(eventId: number) {
  return useQuery({
    queryKey: [api.queries.listByEvent.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.queries.listByEvent.path, { eventId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch event queries");
      return api.queries.listByEvent.responses[200].parse(await res.json());
    },
    enabled: !!eventId,
  });
}

export function useSubmitQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.queries.submit.input>) => {
      const res = await fetch(api.queries.submit.path, {
        method: api.queries.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit query");
      return api.queries.submit.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.queries.listAll.path] }),
  });
}

export function useRespondQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ queryId, responseText }: { queryId: number; responseText: string }) => {
      const url = buildUrl(api.queries.respond.path, { queryId });
      const res = await fetch(url, {
        method: api.queries.respond.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responseText }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to respond to query");
      return api.queries.respond.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.queries.listAll.path] });
    },
  });
}

export function useSendQueryEmail() {
  return useMutation({
    mutationFn: async (queryId: number) => {
      const url = buildUrl(api.queries.sendEmail.path, { queryId });
      const res = await fetch(url, {
        method: api.queries.sendEmail.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send email");
      return api.queries.sendEmail.responses[200].parse(await res.json());
    },
  });
}
