"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { login, register } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";

type AuthPageFormProps = {
  mode: "login" | "register";
};

export function AuthPageForm({ mode }: AuthPageFormProps) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (hasHydrated && token) {
      router.replace("/calendar");
    }
  }, [hasHydrated, token, router]);

  const title = useMemo(
    () => (mode === "register" ? "Create account" : "Welcome back"),
    [mode],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const authResult =
        mode === "register"
          ? await register({ email, password, displayName })
          : await login({ email, password });

      setAuth(authResult.accessToken, authResult.user);
      router.replace("/calendar");
    } catch {
      setError(
        "Authentication failed. Please check your details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!hasHydrated) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-6">
        <p className="rounded-xl bg-white/80 px-4 py-2 text-sm text-zinc-600 shadow">
          Loading session...
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10">
      <Card className="w-full border-0 bg-white/85 shadow-xl backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>
            {mode === "register"
              ? "Create your account to access calendar workspace."
              : "Sign in to continue to your calendar workspace."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={onSubmit}>
            {mode === "register" ? (
              <Input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Display name"
              />
            ) : null}

            <Input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              type="email"
              required
            />

            <Input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              type="password"
              minLength={6}
              required
            />

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting
                ? "Please wait..."
                : mode === "register"
                  ? "Register"
                  : "Login"}
            </Button>
          </form>

          <p className="mt-4 text-sm text-zinc-600">
            {mode === "register"
              ? "Already have an account?"
              : "Need an account?"}{" "}
            <Link
              href={mode === "register" ? "/login" : "/register"}
              className="font-medium text-zinc-900 underline"
            >
              {mode === "register" ? "Login" : "Register"}
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
