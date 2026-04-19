"use client";

import dynamic from "next/dynamic";

const AuthPageForm = dynamic(
  () =>
    import("@/features/auth/components/auth-page-form").then(
      (mod) => mod.AuthPageForm,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-6">
        <p className="rounded-xl bg-white/80 px-4 py-2 text-sm text-zinc-600 shadow">
          Loading session...
        </p>
      </div>
    ),
  },
);

export default function RegisterPage() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-[radial-gradient(circle_at_top_right,#dbeafe_15%,transparent_50%),radial-gradient(circle_at_bottom_left,#fed7aa_15%,transparent_45%),#f8fafc]">
      <AuthPageForm mode="register" />
    </div>
  );
}
