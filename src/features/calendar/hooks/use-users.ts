"use client";

import { useQuery } from "@tanstack/react-query";
import { listUsers } from "@/lib/api/users";
import { queryKeys } from "@/lib/query/keys";
import { useAuthStore } from "@/store/auth-store";

export function useUsers() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  return useQuery({
    queryKey: queryKeys.users,
    queryFn: listUsers,
    enabled: hasHydrated && Boolean(token),
  });
}
