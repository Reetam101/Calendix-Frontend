export type Role = "admin" | "user";

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
  displayName: string;
};

export type AuthResponse = {
  accessToken: string;
  user: AuthUser;
};

export type UserSummary = {
  id: string;
  email: string;
  role: Role;
  displayName: string;
};

export type RecurrenceFrequency = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
export type WeekDay = "SU" | "MO" | "TU" | "WE" | "TH" | "FR" | "SA";

export type Recurrence = {
  frequency: RecurrenceFrequency;
  interval?: number;
  until?: string;
  count?: number;
  byWeekDays?: WeekDay[];
  byMonthDay?: number[];
  byMonth?: number[];
};

export type CalendarEvent = {
  _id: string;
  seriesEventId: string;
  occurrenceDate: string;
  isRecurringInstance: boolean;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  meetingLink: string;
  attendeeIds: string[];
  ownerId: string;
  recurrence?: Recurrence;
};

export type CreateEventInput = {
  title: string;
  description?: string;
  startsAt: string;
  endsAt: string;
  meetingLink?: string;
  attendeeIds?: string[];
  recurrence?: Recurrence;
};

export type UpdateEventInput = Partial<CreateEventInput> & {
  updateScope?: "this_event" | "future_events" | "full_series";
  occurrenceDate?: string;
};
