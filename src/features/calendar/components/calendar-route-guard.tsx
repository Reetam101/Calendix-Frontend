"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LazyCalendarShell } from "@/features/calendar/components/lazy-calendar-shell";
import { WorkspaceLoader } from "@/features/calendar/components/workspace-loader";
import { useAuthStore } from "@/store/auth-store";

export function CalendarRouteGuard() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    if (hasHydrated && !token) {
      router.replace("/login");
    }
  }, [hasHydrated, token, router]);

  if (!hasHydrated) {
    return <WorkspaceLoader />;
  }

  if (!token) {
    return null;
  }

  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-[radial-gradient(circle_at_top_right,#dbeafe_15%,transparent_50%),radial-gradient(circle_at_bottom_left,#fed7aa_15%,transparent_45%),#f8fafc]">
      <LazyCalendarShell />
    </div>
  );
}
