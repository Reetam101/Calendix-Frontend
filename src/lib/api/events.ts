import { api } from "./client";
import { CalendarEvent, CreateEventInput, UpdateEventInput } from "@/types/api";

export async function listEvents(params?: { from?: string; to?: string }) {
  const { data } = await api.get<CalendarEvent[]>("/events", {
    params,
  });
  return data;
}

export async function createEvent(payload: CreateEventInput) {
  const { data } = await api.post<CalendarEvent>("/events", payload);
  return data;
}

export async function updateEvent(eventId: string, payload: UpdateEventInput) {
  const { data } = await api.patch(`/events/${eventId}`, payload);
  return data;
}

export async function deleteEvent(
  eventId: string,
  options?: {
    scope?: "this_event" | "future_events" | "full_series";
    occurrenceDate?: string;
  },
) {
  const { data } = await api.delete(`/events/${eventId}`, {
    params: options,
  });
  return data;
}
