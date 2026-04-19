"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/store/auth-store";

const featureList = [
  {
    icon: CalendarClock,
    title: "Recurring schedules",
    description:
      "Set daily, weekly, and monthly recurrence rules without manual duplication.",
  },
  {
    icon: Users,
    title: "Team visibility",
    description:
      "Coordinate availability across users with a single shared workspace view.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    description:
      "Control who can create, edit, and manage events with secure auth policies.",
  },
  {
    icon: Layers,
    title: "Modern fullstack setup",
    description:
      "Built with Next.js, NestJS, and a clean API contract for reliable scaling.",
  },
];

export default function HomePage() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const primaryHref = hasHydrated && token ? "/calendar" : "/register";
  const primaryLabel = hasHydrated && token ? "Open calendar" : "Start free";

  return (
    <main className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_#d6f5e8_0%,_#f4f8ff_40%,_#fefcf7_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -left-10 top-16 h-40 w-40 rounded-full bg-emerald-200/70 blur-3xl" />
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-sky-200/70 blur-3xl" />
        <div className="absolute bottom-10 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-amber-100/90 blur-3xl" />
      </div>

      <section className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 lg:px-8 lg:pb-18">
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-zinc-900 text-zinc-50 shadow-lg shadow-zinc-900/15">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide text-zinc-800">
                Calendix
              </p>
              <p className="text-xs text-zinc-500">Organize your week with intent</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" render={<Link href="/login" />}>
              Login
            </Button>
            <Button render={<Link href={primaryHref} />}>
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="space-y-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-6 motion-safe:duration-700">
            <Badge className="bg-emerald-700 text-emerald-50">Next.js + NestJS</Badge>
            <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              Plan fast. Collaborate clearly. Never miss the moment.
            </h1>
            <p className="max-w-xl text-pretty text-base text-zinc-600 sm:text-lg">
              Calendix is your shared command center for events, meetings,
              and recurring schedules. Keep everyone aligned with one elegant,
              role-aware workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" render={<Link href={primaryHref} />}>
                {primaryLabel}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" render={<Link href="/calendar" />}>
                View live calendar
              </Button>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-3 pt-3">
              <Card className="bg-white/70 backdrop-blur-sm">
                <CardContent className="pt-4">
                  <p className="text-xl font-semibold text-zinc-900">10x</p>
                  <p className="text-xs text-zinc-600">Faster planning</p>
                </CardContent>
              </Card>
              <Card className="bg-white/70 backdrop-blur-sm">
                <CardContent className="pt-4">
                  <p className="text-xl font-semibold text-zinc-900">100%</p>
                  <p className="text-xs text-zinc-600">Shared visibility</p>
                </CardContent>
              </Card>
              <Card className="bg-white/70 backdrop-blur-sm">
                <CardContent className="pt-4">
                  <p className="text-xl font-semibold text-zinc-900">24/7</p>
                  <p className="text-xs text-zinc-600">Anywhere access</p>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="overflow-hidden border-0 bg-white/75 shadow-2xl shadow-zinc-800/10 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-6 motion-safe:duration-700">
            <CardHeader>
              <CardTitle className="text-xl text-zinc-900">Calendar preview</CardTitle>
              <CardDescription>
                Designed for quick scanning, confident edits, and seamless team flow.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white">
                <Image
                  src="/screenshots/calendar-overview.svg"
                  alt="Calendar month overview"
                  width={1200}
                  height={760}
                  className="h-auto w-full"
                  priority
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
              Built for focused scheduling
            </h2>
            <p className="text-zinc-600">
              Practical tools that keep your calendar clean, collaborative, and reliable.
            </p>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex">
            Shadcn UI + Tailwind CSS
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureList.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <Card
                key={feature.title}
                className="border-0 bg-white/80 shadow-sm backdrop-blur-sm transition-transform duration-200 hover:-translate-y-1"
                style={{ animationDelay: `${index * 110}ms` }}
              >
                <CardHeader>
                  <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-zinc-50">
                    <Icon className="h-4 w-4" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-20">
        <Card className="border-0 bg-zinc-900 text-zinc-100 shadow-2xl shadow-zinc-900/20">
          <CardHeader>
            <CardTitle className="text-2xl sm:text-3xl">
              Ready to simplify your scheduling flow?
            </CardTitle>
            <CardDescription className="text-zinc-300">
              Join the workspace, create your first event, and keep your team in sync.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button size="lg" variant="secondary" render={<Link href={primaryHref} />}>
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/login" />}>
              Login
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
