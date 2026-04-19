import { api } from "./client";
import { AuthResponse } from "@/types/api";

export type RegisterInput = {
  email: string;
  password: string;
  displayName?: string;
  role?: "admin" | "user";
};

export type LoginInput = {
  email: string;
  password: string;
};

export async function register(payload: RegisterInput) {
  const { data } = await api.post<AuthResponse>("/auth/register", payload);
  return data;
}

export async function login(payload: LoginInput) {
  const { data } = await api.post<AuthResponse>("/auth/login", payload);
  return data;
}
