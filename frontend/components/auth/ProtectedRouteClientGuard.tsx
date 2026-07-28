"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { isProtectedRoute } from "@/lib/auth/routes";

export function ProtectedRouteClientGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user && isProtectedRoute(pathname)) {
      router.replace("/");
      router.refresh();
    }
  }, [isLoading, user, pathname, router]);

  if (!isLoading && !user && isProtectedRoute(pathname)) {
    return null;
  }

  return <>{children}</>;
}
