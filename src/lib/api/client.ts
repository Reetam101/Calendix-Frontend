import axios from "axios";
import { useAuthStore } from "@/store/auth-store";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
});

let isRedirectingUnauthorized = false;

function shouldSkipUnauthorizedRedirect(url?: string) {
  if (!url) {
    return false;
  }

  return url.includes("/auth/login") || url.includes("/auth/register");
}

function getPersistedToken() {
  const storeToken = useAuthStore.getState().token;
  if (storeToken) {
    return storeToken;
  }

  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem("calendar-auth-store");
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as {
      state?: { token?: string | null };
    };
    return parsed.state?.token ?? null;
  } catch {
    return null;
  }
}

api.interceptors.request.use((config) => {
  const token = getPersistedToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status as number | undefined;
    const requestUrl = error?.config?.url as string | undefined;

    if (
      status === 401 &&
      typeof window !== "undefined" &&
      !shouldSkipUnauthorizedRedirect(requestUrl)
    ) {
      useAuthStore.getState().clearAuth();

      const isAuthRoute =
        window.location.pathname === "/login" ||
        window.location.pathname === "/register";

      if (!isAuthRoute && !isRedirectingUnauthorized) {
        isRedirectingUnauthorized = true;
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  },
);
