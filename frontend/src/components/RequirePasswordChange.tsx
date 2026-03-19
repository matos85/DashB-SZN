"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function RequirePasswordChange({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    if (!user.must_change_password) return;
    if (pathname === "/change-password" || pathname === "/login") return;
    router.replace("/change-password");
  }, [user, loading, pathname, router]);

  return <>{children}</>;
}
