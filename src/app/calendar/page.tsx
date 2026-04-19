"use client";

import dynamic from "next/dynamic";
import { WorkspaceLoader } from "@/features/calendar/components/workspace-loader";

const CalendarRouteGuard = dynamic(
  () =>
    import("@/features/calendar/components/calendar-route-guard").then(
      (mod) => mod.CalendarRouteGuard,
    ),
  {
    ssr: false,
    loading: () => <WorkspaceLoader subtitle="Loading route module..." />,
  },
);

export default function CalendarPage() {
  return <CalendarRouteGuard />;
}
