"use client";

import { FormEvent, useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateEvent,
  useDeleteEvent,
  useEvents,
  useUpdateEvent,
} from "@/features/calendar/hooks/use-events";
import { useUsers } from "@/features/calendar/hooks/use-users";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
  CalendarEvent,
  RecurrenceFrequency,
  UpdateEventInput,
  WeekDay,
} from "@/types/api";

type CalendarBoardProps = {
  token: string | null;
};

type ViewRange = {
  from: string;
  to: string;
};

type ModalMode = "create" | "edit";

const HOUR_MS = 1000 * 60 * 60;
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

function toInputDateTime(value: Date) {
  const offsetMs = value.getTimezoneOffset() * 60 * 1000;
  const local = new Date(value.getTime() - offsetMs);
  return local.toISOString().slice(0, 16);
}

export function CalendarBoard({ token }: CalendarBoardProps) {
  const authUser = useAuthStore((state) => state.user);
  const isAdmin = authUser?.role === "admin";

  const [range, setRange] = useState<ViewRange>(() => {
    const now = new Date();
    return {
      from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
      to: new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString(),
    };
  });

  const eventsQuery = useEvents(range);
  const usersQuery = useUsers();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [attendeeIds, setAttendeeIds] = useState<string[]>([]);
  const [pendingAttendeeId, setPendingAttendeeId] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>("WEEKLY");
  const [interval, setInterval] = useState(1);
  const [count, setCount] = useState("");
  const [until, setUntil] = useState("");
  const [byWeekDays, setByWeekDays] = useState<WeekDay[]>([]);
  const [byMonthDay, setByMonthDay] = useState<number[]>([]);
  const [byMonth, setByMonth] = useState<number[]>([]);
  const [editScope, setEditScope] = useState<
    "this_event" | "future_events" | "full_series"
  >("full_series");
  const [formError, setFormError] = useState("");

  const users = usersQuery.data ?? [];
  const usersById = useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users],
  );

  const recurrenceLocked =
    modalMode === "edit" &&
    activeEvent?.isRecurringInstance &&
    editScope === "this_event";

  const recurrenceSectionDisabled =
    modalMode === "edit" && Boolean(activeEvent?.recurrence);

  const availableAttendees = useMemo(
    () => users.filter((user) => !attendeeIds.includes(user.id)),
    [attendeeIds, users],
  );

  const calendarEvents = useMemo(
    () =>
      (eventsQuery.data ?? []).map((event: CalendarEvent) => ({
        id: event._id,
        title: event.title,
        start: event.startsAt,
        end: event.endsAt,
        extendedProps: {
          seriesEventId: event.seriesEventId,
          occurrenceDate: event.occurrenceDate,
          sourceEvent: event,
        },
      })),
    [eventsQuery.data],
  );

  function resolveUserLabel(userId: string) {
    const user = usersById.get(userId);
    if (!user) {
      return userId;
    }

    return user.displayName
      ? `${user.displayName} (${user.email})`
      : user.email;
  }

  function resolveUserEmail(userId: string) {
    return usersById.get(userId)?.email ?? userId;
  }

  function toggleWeekDay(day: WeekDay) {
    if (recurrenceSectionDisabled) {
      return;
    }

    setByWeekDays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day],
    );
  }

  function toggleMonthDay(day: number) {
    if (recurrenceSectionDisabled) {
      return;
    }

    setByMonthDay((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day].sort((a, b) => a - b),
    );
  }

  function toggleMonth(month: number) {
    if (recurrenceSectionDisabled) {
      return;
    }

    setByMonth((current) =>
      current.includes(month)
        ? current.filter((value) => value !== month)
        : [...current, month].sort((a, b) => a - b),
    );
  }

  function addAttendee() {
    if (!pendingAttendeeId) {
      return;
    }

    setAttendeeIds((current) => {
      if (current.includes(pendingAttendeeId)) {
        return current;
      }
      return [...current, pendingAttendeeId];
    });
    setPendingAttendeeId("");
  }

  function removeAttendee(userId: string) {
    setAttendeeIds((current) => current.filter((value) => value !== userId));
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setStartsAt("");
    setEndsAt("");
    setMeetingLink("");
    setAttendeeIds([]);
    setPendingAttendeeId("");
    setRecurring(false);
    setFrequency("WEEKLY");
    setInterval(1);
    setCount("");
    setUntil("");
    setByWeekDays([]);
    setByMonthDay([]);
    setByMonth([]);
    setEditScope("full_series");
    setFormError("");
  }

  function openCreateModal(selectedDate: Date) {
    resetForm();
    setModalMode("create");
    setActiveEvent(null);

    const start = new Date(selectedDate);
    const end = new Date(start.getTime() + HOUR_MS);

    setStartsAt(toInputDateTime(start));
    setEndsAt(toInputDateTime(end));
    setIsModalOpen(true);
  }

  function openEditModal(event: CalendarEvent) {
    resetForm();
    setModalMode("edit");
    setActiveEvent(event);
    setTitle(event.title);
    setDescription(event.description ?? "");
    setStartsAt(toInputDateTime(new Date(event.startsAt)));
    setEndsAt(toInputDateTime(new Date(event.endsAt)));
    setMeetingLink(event.meetingLink ?? "");
    setAttendeeIds(event.attendeeIds ?? []);

    if (event.recurrence) {
      setRecurring(true);
      setFrequency(event.recurrence.frequency);
      setInterval(event.recurrence.interval ?? 1);
      setCount(event.recurrence.count ? String(event.recurrence.count) : "");
      setUntil(
        event.recurrence.until
          ? toInputDateTime(new Date(event.recurrence.until))
          : "",
      );
      setByWeekDays(event.recurrence.byWeekDays ?? []);
      setByMonthDay(event.recurrence.byMonthDay ?? []);
      setByMonth(event.recurrence.byMonth ?? []);
    }

    if (event.isRecurringInstance) {
      setEditScope("this_event");
    }

    setIsModalOpen(true);
  }

  async function onDelete(
    scope: "this_event" | "future_events" | "full_series",
  ) {
    if (!activeEvent) return;

    await deleteEvent.mutateAsync({
      eventId: activeEvent.seriesEventId,
      options: {
        scope,
        occurrenceDate:
          scope === "this_event" || scope === "future_events"
            ? activeEvent.occurrenceDate
            : undefined,
      },
    });

    setIsModalOpen(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!token) return;

    if (new Date(startsAt) >= new Date(endsAt)) {
      setFormError("End time must be after start time.");
      return;
    }

    const recurrencePayload = recurring
      ? {
          frequency,
          interval,
          count: count ? Number(count) : undefined,
          until: until ? new Date(until).toISOString() : undefined,
          byWeekDays: byWeekDays.length > 0 ? byWeekDays : undefined,
          byMonthDay: byMonthDay.length > 0 ? byMonthDay : undefined,
          byMonth: byMonth.length > 0 ? byMonth : undefined,
        }
      : undefined;

    if (modalMode === "create") {
      await createEvent.mutateAsync({
        title,
        description,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        meetingLink,
        attendeeIds,
        recurrence: recurrencePayload,
      });
      setIsModalOpen(false);
      return;
    }

    if (!activeEvent) {
      return;
    }

    const updatePayload: UpdateEventInput = {
      title,
      description,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(endsAt).toISOString(),
      meetingLink,
      attendeeIds,
      updateScope: editScope,
      occurrenceDate: activeEvent.occurrenceDate,
      recurrence: recurrenceLocked ? undefined : recurrencePayload,
    };

    await updateEvent.mutateAsync({
      eventId: activeEvent.seriesEventId,
      payload: updatePayload,
    });

    setIsModalOpen(false);
  }

  return (
    <div className="space-y-4">
      {!token ? (
        <p className="rounded-2xl border border-dashed bg-white/70 p-6 text-sm text-muted-foreground">
          Sign in to load and manage calendar events.
        </p>
      ) : null}

      <div className="calendar-board rounded-3xl border border-white/60 bg-white/85 p-3 shadow-xl">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          height="auto"
          selectable={Boolean(token)}
          dateClick={(info) => {
            if (!token) return;
            openCreateModal(info.date);
          }}
          select={(info) => {
            if (!token) return;
            openCreateModal(info.start);
          }}
          eventContent={(info) => {
            const sourceEvent = info.event.extendedProps.sourceEvent as
              | CalendarEvent
              | undefined;

            return (
              <div className="leading-tight text-white">
                <div className="truncate font-medium text-white">
                  {info.event.title}
                </div>
                {isAdmin && sourceEvent ? (
                  <div className="mt-0.5 truncate text-[10px] uppercase tracking-wide text-white/90">
                    By {resolveUserEmail(sourceEvent.ownerId)}
                  </div>
                ) : null}
              </div>
            );
          }}
          events={calendarEvents}
          datesSet={(info) => {
            setRange({
              from: info.start.toISOString(),
              to: info.end.toISOString(),
            });
          }}
          eventClick={(info) => {
            const sourceEvent = info.event.extendedProps.sourceEvent as
              | CalendarEvent
              | undefined;
            if (!sourceEvent) {
              return;
            }

            openEditModal(sourceEvent);
          }}
        />

        {eventsQuery.isLoading ? (
          <p className="px-3 pt-2 text-sm text-zinc-500">Loading events...</p>
        ) : null}
        {eventsQuery.isError ? (
          <p className="px-3 pt-2 text-sm text-destructive">
            Failed to load events for this calendar range.
          </p>
        ) : null}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent
          className="max-h-[92vh] max-w-2xl overflow-auto p-5"
          showCloseButton={false}
        >
          <DialogHeader>
            <DialogTitle>
              {modalMode === "create" ? "Create event" : "Edit event"}
            </DialogTitle>
            <DialogDescription>
              {modalMode === "create"
                ? "Add event details and save directly into your calendar."
                : "Update event details and apply changes to the selected scope."}
            </DialogDescription>
          </DialogHeader>

          {isAdmin && modalMode === "edit" && activeEvent ? (
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
              <span className="font-medium">Author:</span>{" "}
              {resolveUserLabel(activeEvent.ownerId)}
            </div>
          ) : null}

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
            <div className="grid gap-3 sm:grid-cols-2">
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
            </div>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-zinc-700">Meeting link</span>
              <Input
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="Meeting link (optional)"
                type="url"
              />
            </label>

            <div className="space-y-2 rounded-xl border border-zinc-200 bg-white p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Attendees
              </p>
              {usersQuery.isLoading ? (
                <p className="text-sm text-zinc-500">Loading users...</p>
              ) : usersQuery.isError ? (
                <p className="text-sm text-destructive">
                  Could not load users list.
                </p>
              ) : (
                <>
                  <div className="flex gap-2">
                    <select
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm"
                      value={pendingAttendeeId}
                      onChange={(e) => setPendingAttendeeId(e.target.value)}
                    >
                      <option value="">Select a user</option>
                      {availableAttendees.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.displayName} ({user.email})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={buttonVariants({ variant: "outline" })}
                      onClick={addAttendee}
                      disabled={!pendingAttendeeId}
                    >
                      Add
                    </button>
                  </div>

                  {attendeeIds.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {attendeeIds.map((id) => (
                        <button
                          key={id}
                          type="button"
                          className="rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs text-zinc-700 hover:bg-zinc-200"
                          onClick={() => removeAttendee(id)}
                          title="Remove attendee"
                        >
                          {resolveUserLabel(id)} x
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-500">
                      No attendees selected.
                    </p>
                  )}
                </>
              )}
            </div>

            {modalMode === "edit" && activeEvent?.isRecurringInstance ? (
              <div className="space-y-1">
                <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Apply updates to
                </label>
                <select
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm"
                  value={editScope}
                  onChange={(e) =>
                    setEditScope(
                      e.target.value as
                        | "this_event"
                        | "future_events"
                        | "full_series",
                    )
                  }
                >
                  <option value="this_event">This occurrence only</option>
                  <option value="future_events">
                    This and future occurrences
                  </option>
                  <option value="full_series">All occurrences</option>
                </select>
              </div>
            ) : null}

            <label className="flex items-center gap-2 text-sm">
              <input
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
                className="h-4 w-4"
                type="checkbox"
                disabled={recurrenceSectionDisabled}
              />
              Recurring event
            </label>

            {recurrenceSectionDisabled ? (
              <p className="text-xs text-zinc-500">
                Recurrence settings are temporarily locked while editing
                recurring events.
              </p>
            ) : recurrenceLocked ? (
              <p className="text-xs text-zinc-500">
                Recurrence settings cannot be changed when editing a single
                occurrence.
              </p>
            ) : null}

            {recurring ? (
              <div
                className={`space-y-3 rounded-xl border border-zinc-200 p-3 ${
                  recurrenceSectionDisabled
                    ? "bg-zinc-100/80 opacity-60"
                    : "bg-zinc-50/80"
                }`}
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  {recurrenceOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={cn(
                        buttonVariants({
                          variant: frequency === option ? "default" : "outline",
                        }),
                        "justify-start",
                      )}
                      onClick={() => setFrequency(option)}
                      disabled={recurrenceSectionDisabled}
                    >
                      {option}
                    </button>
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
                      disabled={recurrenceSectionDisabled}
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
                      disabled={recurrenceSectionDisabled}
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
                    disabled={recurrenceSectionDisabled}
                  />
                </label>

                {frequency === "WEEKLY" ? (
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                      By week days
                    </p>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                      {weekDayOptions.map((day) => (
                        <button
                          key={day}
                          type="button"
                          className={cn(
                            buttonVariants({
                              variant: byWeekDays.includes(day)
                                ? "default"
                                : "outline",
                            }),
                            "justify-center",
                          )}
                          onClick={() => toggleWeekDay(day)}
                          disabled={recurrenceSectionDisabled}
                        >
                          {day}
                        </button>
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
                        <button
                          key={day}
                          type="button"
                          className={cn(
                            buttonVariants({
                              variant: byMonthDay.includes(day)
                                ? "default"
                                : "outline",
                            }),
                            "h-8 justify-center",
                          )}
                          onClick={() => toggleMonthDay(day)}
                          disabled={recurrenceSectionDisabled}
                        >
                          {day}
                        </button>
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
                        <button
                          key={month.value}
                          type="button"
                          className={cn(
                            buttonVariants({
                              variant: byMonth.includes(month.value)
                                ? "default"
                                : "outline",
                            }),
                            "h-8 justify-center",
                          )}
                          onClick={() => toggleMonth(month.value)}
                          disabled={recurrenceSectionDisabled}
                        >
                          {month.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {formError ? (
              <p className="text-sm text-destructive">{formError}</p>
            ) : null}

            <DialogFooter className="flex-wrap justify-start pt-1 sm:justify-start">
              <button
                type="submit"
                className={buttonVariants({ variant: "default" })}
                disabled={
                  createEvent.isPending || updateEvent.isPending || !token
                }
              >
                {createEvent.isPending || updateEvent.isPending
                  ? "Saving..."
                  : modalMode === "create"
                    ? "Create event"
                    : "Save changes"}
              </button>
              <button
                type="button"
                className={buttonVariants({ variant: "outline" })}
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              {modalMode === "edit" && activeEvent ? (
                <>
                  {activeEvent.isRecurringInstance ? (
                    <button
                      type="button"
                      className={buttonVariants({ variant: "destructive" })}
                      onClick={() => void onDelete("this_event")}
                      disabled={deleteEvent.isPending}
                    >
                      Delete occurrence
                    </button>
                  ) : null}
                  {activeEvent.isRecurringInstance ? (
                    <button
                      type="button"
                      className={buttonVariants({ variant: "destructive" })}
                      onClick={() => void onDelete("future_events")}
                      disabled={deleteEvent.isPending}
                    >
                      Delete this and future
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={buttonVariants({ variant: "destructive" })}
                    onClick={() => void onDelete("full_series")}
                    disabled={deleteEvent.isPending}
                  >
                    Delete event
                  </button>
                </>
              ) : null}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
