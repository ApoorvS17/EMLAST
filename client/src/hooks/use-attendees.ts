import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useEventAttendees(eventId: number) {
  return useQuery({
    queryKey: [api.eventAttendees.list.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.eventAttendees.list.path, { eventId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch attendees");
      return api.eventAttendees.list.responses[200].parse(await res.json());
    },
    enabled: !!eventId,
  });
}

export function useAddAttendee(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.eventAttendees.add.input>) => {
      const url = buildUrl(api.eventAttendees.add.path, { eventId });
      const res = await fetch(url, {
        method: api.eventAttendees.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add attendee");
      return api.eventAttendees.add.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eventAttendees.list.path, eventId] }),
  });
}

export function useBulkApprove(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.eventAttendees.bulkApprove.input>) => {
      const url = buildUrl(api.eventAttendees.bulkApprove.path, { eventId });
      const res = await fetch(url, {
        method: api.eventAttendees.bulkApprove.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to bulk approve");
      return api.eventAttendees.bulkApprove.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eventAttendees.list.path, eventId] }),
  });
}

export function useBulkAssignZone(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.eventAttendees.bulkAssignZone.input>) => {
      const url = buildUrl(api.eventAttendees.bulkAssignZone.path, { eventId });
      const res = await fetch(url, {
        method: api.eventAttendees.bulkAssignZone.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to bulk assign zone");
      return api.eventAttendees.bulkAssignZone.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eventAttendees.list.path, eventId] }),
  });
}

export function useSendInvitations(eventId: number) {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.invitations.send.input>) => {
      const url = buildUrl(api.invitations.send.path, { eventId });
      const res = await fetch(url, {
        method: api.invitations.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send invitations");
      return api.invitations.send.responses[201].parse(await res.json());
    }
  });
}
