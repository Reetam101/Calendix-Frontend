"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useDeleteEvent,
  useUpdateEvent,
} from "@/features/calendar/hooks/use-events";
import { CalendarEvent } from "@/types/api";

type EventListProps = {
  events: CalendarEvent[];
};

export function EventList({ events }: EventListProps) {
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  async function onDeleteSeries(event: CalendarEvent) {
    await deleteEvent.mutateAsync({
      eventId: event.seriesEventId,
      options: { scope: "full_series" },
    });
  }

  async function onDeleteOccurrence(event: CalendarEvent) {
    await deleteEvent.mutateAsync({
      eventId: event.seriesEventId,
      options: {
        scope: "this_event",
        occurrenceDate: event.occurrenceDate,
      },
    });
  }

  async function onUpdateOccurrenceTitle(event: CalendarEvent) {
    const title = window.prompt(
      "Updated title for this occurrence",
      event.title,
    );
    if (!title) return;

    await updateEvent.mutateAsync({
      eventId: event.seriesEventId,
      payload: {
        title,
        updateScope: "this_event",
        occurrenceDate: event.occurrenceDate,
      },
    });
  }

  async function onUpdateFutureTitle(event: CalendarEvent) {
    const title = window.prompt(
      "Updated title for this and future occurrences",
      event.title,
    );
    if (!title) return;

    await updateEvent.mutateAsync({
      eventId: event.seriesEventId,
      payload: {
        title,
        updateScope: "future_events",
        occurrenceDate: event.occurrenceDate,
      },
    });
  }

  return (
    <div className="grid gap-4">
      {events.map((event) => (
        <Card
          key={event._id}
          className="border-0 bg-white/85 shadow-md backdrop-blur-sm"
        >
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              {event.title}
              {event.recurrence ? (
                <Badge variant="outline">Recurring</Badge>
              ) : null}
            </CardTitle>
            <CardDescription>
              {new Date(event.startsAt).toLocaleString()} -{" "}
              {new Date(event.endsAt).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{event.description || "No description added."}</p>
            <p>
              Meeting link:{" "}
              {event.meetingLink ? (
                <a
                  className="text-primary underline"
                  href={event.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Join meeting
                </a>
              ) : (
                "Not set"
              )}
            </p>
            <p>Attendees: {event.attendeeIds?.length ?? 0}</p>
            {event.recurrence ? (
              <p>
                Rule: {event.recurrence.frequency} every{" "}
                {event.recurrence.interval ?? 1} interval(s)
                {event.recurrence.byWeekDays?.length
                  ? ` | byWeekDays: ${event.recurrence.byWeekDays.join(",")}`
                  : ""}
                {event.recurrence.byMonthDay?.length
                  ? ` | byMonthDay: ${event.recurrence.byMonthDay.join(",")}`
                  : ""}
                {event.recurrence.byMonth?.length
                  ? ` | byMonth: ${event.recurrence.byMonth.join(",")}`
                  : ""}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-1">
              {event.isRecurringInstance ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onUpdateOccurrenceTitle(event)}
                  >
                    Edit this occurrence
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onUpdateFutureTitle(event)}
                  >
                    Edit this and future
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => onDeleteOccurrence(event)}
                  >
                    Delete occurrence
                  </Button>
                </>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => onDeleteSeries(event)}
              >
                Delete event
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
      {events.length === 0 ? (
        <Card className="border-dashed bg-white/60">
          <CardContent className="py-6 text-sm text-muted-foreground">
            No events yet. Create one to get started.
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
