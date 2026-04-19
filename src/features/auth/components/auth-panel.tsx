"use client";

import { FormEvent, useMemo, useState } from "react";
import { login, register } from "@/lib/api/auth";
import { useAuthStore } from "@/store/auth-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AuthPanel() {
  const [isRegister, setIsRegister] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const title = useMemo(
    () => (isRegister ? "Create account" : "Welcome back"),
    [isRegister],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const authResult = isRegister
        ? await register({ email, password, displayName })
        : await login({ email, password });
      setAuth(authResult.accessToken, authResult.user);
      setPassword("");
    } catch {
      setError(
        "Authentication failed. Please check your details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (user) {
    return (
      <Card className="border-0 bg-white/80 shadow-lg backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-xl">
            Signed In
            <Badge variant="secondary" className="capitalize">
              {user.role}
            </Badge>
          </CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You are authenticated and can manage events based on your role.
          </p>
          <Button onClick={clearAuth} variant="outline">
            Log out
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 bg-white/80 shadow-lg backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription>
          {isRegister
            ? "Register to create and manage your calendar."
            : "Sign in to access your events dashboard."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={onSubmit}>
          {isRegister ? (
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
          <div className="flex gap-2">
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Please wait..."
                : isRegister
                  ? "Register"
                  : "Login"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRegister((current) => !current)}
            >
              {isRegister ? "Use login" : "Use register"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
