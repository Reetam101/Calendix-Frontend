"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { CalendarBoard } from "./calendar-board";

export default function CalendarShell() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  function onLogout() {
    clearAuth();
    router.replace("/login");
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-8 md:px-8">
      <section className="rounded-3xl border border-white/60 bg-[linear-gradient(130deg,#fff7ed_5%,#ecfeff_45%,#eef2ff_95%)] p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl">
              Calendar Workspace
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 md:text-base">
              Manage one-off and recurring events, attendee lists, and meeting
              links with role-based access.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-zinc-700">{user?.email}</p>
            <Button variant="outline" onClick={onLogout}>
              Log out
            </Button>
          </div>
        </div>
      </section>

      <section>
        <CalendarBoard token={token} />
      </section>
    </main>
  );
}
