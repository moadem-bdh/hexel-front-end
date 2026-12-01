"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, dashboardHome } from "@/contexts/AuthContext";

// /dashboard sends each user to their own dashboard
export default function Page() {
  const { role, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready) router.replace(role ? dashboardHome[role] : "/auth?redirect=/dashboard");
  }, [ready, role, router]);

  return null;
}
