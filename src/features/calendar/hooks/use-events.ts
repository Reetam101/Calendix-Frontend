"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createEvent,
  deleteEvent,
  listEvents,
  updateEvent,
} from "@/lib/api/events";
import { queryKeys } from "@/lib/query/keys";
import { useAuthStore } from "@/store/auth-store";
import { CreateEventInput, UpdateEventInput } from "@/types/api";

type EventsRange = {
  from?: string;
  to?: string;
};

export function useEvents(range?: EventsRange) {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const fromIso = range?.from ?? new Date().toISOString();
  const toIso =
    range?.to ??
    new Date(
      new Date(fromIso).getTime() + 1000 * 60 * 60 * 24 * 60,
    ).toISOString();

  return useQuery({
    queryKey: [...queryKeys.events, fromIso, toIso],
    queryFn: () => listEvents({ from: fromIso, to: toIso }),
    enabled: hasHydrated && Boolean(token),
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEventInput) => createEvent(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      payload,
    }: {
      eventId: string;
      payload: UpdateEventInput;
    }) => updateEvent(eventId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      options,
    }: {
      eventId: string;
      options?: {
        scope?: "this_event" | "future_events" | "full_series";
        occurrenceDate?: string;
      };
    }) => deleteEvent(eventId, options),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    },
  });
}
