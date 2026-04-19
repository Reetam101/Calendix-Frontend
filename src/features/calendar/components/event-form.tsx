"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEvent } from "@/features/calendar/hooks/use-events";
import { useAuthStore } from "@/store/auth-store";
import { RecurrenceFrequency, WeekDay } from "@/types/api";

const recurrenceOptions: RecurrenceFrequency[] = [
  "DAILY",
  "WEEKLY",
  "MONTHLY",
  "YEARLY",
];
const weekDayOptions: WeekDay[] = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const monthDayOptions = Array.from({ length: 31 }, (_, index) => index + 1);
const monthOptions = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
];

export function EventForm() {
  const token = useAuthStore((state) => state.token);
  const createEvent = useCreateEvent();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [attendees, setAttendees] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>("WEEKLY");
  const [interval, setInterval] = useState(1);
  const [count, setCount] = useState("");
  const [until, setUntil] = useState("");
  const [byWeekDays, setByWeekDays] = useState<WeekDay[]>([]);
  const [byMonthDay, setByMonthDay] = useState<number[]>([]);
  const [byMonth, setByMonth] = useState<number[]>([]);
  const [formError, setFormError] = useState("");

  function toggleWeekDay(day: WeekDay) {
    setByWeekDays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day],
    );
  }

  function toggleMonthDay(day: number) {
    setByMonthDay((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day].sort((a, b) => a - b),
    );
  }

  function toggleMonth(month: number) {
    setByMonth((current) =>
      current.includes(month)
        ? current.filter((value) => value !== month)
        : [...current, month].sort((a, b) => a - b),
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!token) {
      return;
    }

    if (new Date(startsAt) >= new Date(endsAt)) {
      setFormError("End time must be after start time.");
      return;
    }

    await createEvent.mutateAsync({
      title,
      description,
      startsAt,
      endsAt,
      meetingLink,
      attendeeIds: attendees
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      recurrence: recurring
        ? {
            frequency,
            interval,
            count: count ? Number(count) : undefined,
            until: until || undefined,
            byWeekDays: byWeekDays.length > 0 ? byWeekDays : undefined,
            byMonthDay: byMonthDay.length > 0 ? byMonthDay : undefined,
            byMonth: byMonth.length > 0 ? byMonth : undefined,
          }
        : undefined,
    });

    setTitle("");
    setDescription("");
    setStartsAt("");
    setEndsAt("");
    setMeetingLink("");
    setAttendees("");
    setRecurring(false);
    setInterval(1);
    setCount("");
    setUntil("");
    setByWeekDays([]);
    setByMonthDay([]);
    setByMonth([]);
    setFormError("");
  }

  return (
    <Card className="border-0 bg-white/80 shadow-lg backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl">Create Event</CardTitle>
        <CardDescription>
          Add standard or recurring events with attendees and meeting links.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={onSubmit}>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">Event title</span>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title"
              required
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">Description</span>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">Starts at</span>
            <Input
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              type="datetime-local"
              required
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">Ends at</span>
            <Input
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              type="datetime-local"
              required
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">Meeting link</span>
            <Input
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="Meeting link (optional)"
              type="url"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">
              Attendees (user IDs)
            </span>
            <Input
              value={attendees}
              onChange={(e) => setAttendees(e.target.value)}
              placeholder="Attendee user IDs separated by commas"
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
              className="h-4 w-4"
              type="checkbox"
            />
            Recurring event
          </label>

          {recurring ? (
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-white/70 p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                {recurrenceOptions.map((option) => (
                  <Button
                    key={option}
                    type="button"
                    variant={frequency === option ? "default" : "outline"}
                    onClick={() => setFrequency(option)}
                    className="justify-start"
                  >
                    {option}
                  </Button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-zinc-700">Interval</span>
                  <Input
                    value={String(interval)}
                    onChange={(e) =>
                      setInterval(Math.max(1, Number(e.target.value || 1)))
                    }
                    type="number"
                    min={1}
                    placeholder="Interval"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-zinc-700">
                    Count (optional)
                  </span>
                  <Input
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    type="number"
                    min={1}
                    placeholder="Count (optional)"
                  />
                </label>
              </div>

              <label className="space-y-1 text-sm">
                <span className="font-medium text-zinc-700">
                  Until (optional)
                </span>
                <Input
                  value={until}
                  onChange={(e) => setUntil(e.target.value)}
                  type="datetime-local"
                  placeholder="Until (optional)"
                />
              </label>

              {frequency === "WEEKLY" ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    By week days
                  </p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                    {weekDayOptions.map((day) => (
                      <Button
                        key={day}
                        type="button"
                        variant={
                          byWeekDays.includes(day) ? "default" : "outline"
                        }
                        onClick={() => toggleWeekDay(day)}
                        className="justify-center"
                      >
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}

              {frequency === "MONTHLY" || frequency === "YEARLY" ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    By month day
                  </p>
                  <div className="grid grid-cols-7 gap-2 sm:grid-cols-8 md:grid-cols-10">
                    {monthDayOptions.map((day) => (
                      <Button
                        key={day}
                        type="button"
                        variant={
                          byMonthDay.includes(day) ? "default" : "outline"
                        }
                        onClick={() => toggleMonthDay(day)}
                        className="h-8 justify-center"
                      >
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}

              {frequency === "YEARLY" ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    By month
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                    {monthOptions.map((month) => (
                      <Button
                        key={month.value}
                        type="button"
                        variant={
                          byMonth.includes(month.value) ? "default" : "outline"
                        }
                        onClick={() => toggleMonth(month.value)}
                        className="h-8 justify-center"
                      >
                        {month.label}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {formError ? (
            <p className="text-sm text-destructive">{formError}</p>
          ) : null}

          <Button disabled={!token || createEvent.isPending}>
            {createEvent.isPending
              ? "Saving..."
              : token
                ? "Save event"
                : "Login required"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
