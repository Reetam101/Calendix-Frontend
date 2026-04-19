"use client";

import dynamic from "next/dynamic";
import { WorkspaceLoader } from "@/features/calendar/components/workspace-loader";

const CalendarShell = dynamic(() => import("./calendar-shell"), {
  ssr: false,
  loading: () => <WorkspaceLoader subtitle="Loading your calendar board..." />,
});

export function LazyCalendarShell() {
  return <CalendarShell />;
}
