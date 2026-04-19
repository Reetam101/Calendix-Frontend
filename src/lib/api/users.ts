import { UserSummary } from "@/types/api";
import { api } from "./client";

export async function listUsers() {
  const { data } = await api.get<UserSummary[]>("/users");
  return data;
}
