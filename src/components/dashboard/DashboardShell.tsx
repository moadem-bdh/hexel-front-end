"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Globe, Loader2, LogOut, Menu, ShieldAlert, X } from "lucide-react";
import type { Role } from "@/data/types";
import { useAuth, dashboardHome } from "@/contexts/AuthContext";
import { usePlatform } from "@/contexts/PlatformContext";
import { cn } from "@/lib/utils";
import { can } from "@/data/permissions";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import NotificationBell from "./NotificationBell";
import { navigation, roleLabels } from "./navigation";

function FullScreenMessage({ children }: { children: ReactNode }) {
  return <div className="relative z-10 flex min-h-screen flex-1 items-center justify-center bg-neutral-50 p-6">{children}</div>;
}

function AccessDenied({ message, href }: { message: string; href: string }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
      <ShieldAlert className="mx-auto size-10 text-red-500" />
      <h1 className="mt-3 font-rubik text-xl font-bold">Access denied</h1>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      <Button href={href} className="mt-5">
        Go to my dashboard
      </Button>
    </div>
  );
}

// `roles`: who may open this dashboard (manager + admin share the management one)
export default function DashboardShell({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, session, ready, logout } = useAuth();
  const { hydrated } = usePlatform();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const loading = !ready || !hydrated;

  // Not logged in: go to the login page and come back here afterwards
  useEffect(() => {
    if (!loading && !user && !leaving) router.replace(`/auth?redirect=${encodeURIComponent(pathname)}`);
  }, [loading, user, leaving, pathname, router]);

  if (loading || !user) {
    return (
      <FullScreenMessage>
        <Loader2 className="size-8 animate-spin text-greenx" />
      </FullScreenMessage>
    );
  }

  const role = session!.role;
  const home = dashboardHome[role];

  // Logged in with another role: no access to this dashboard
  if (!roles.includes(role)) {
    return (
      <FullScreenMessage>
        <AccessDenied
          href={home}
          message={`You are signed in as ${roleLabels[role].toLowerCase()}. This area is reserved for: ${roles.map((r) => roleLabels[r].toLowerCase()).join(", ")}.`}
        />
      </FullScreenMessage>
    );
  }

  const isActive = (href: string) => (href === home ? pathname === home : pathname.startsWith(href));
  // The page being visited, and whether this role has its permission
  const current = navigation[role].find((item) => isActive(item.href));
  const allowed = !current?.permission || can(role, current.permission);
  // Sidebar only lists what this role is allowed to see
  const items = navigation[role].filter((item) => !item.permission || can(role, item.permission));

  async function handleLogout() {
    // Leave first so the "not logged in" redirect above doesn't kick in
    setLeaving(true);
    router.push("/");
    await logout();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/" aria-label="Hexel home">
          <Image src="/assets/icons/logo-long.svg" alt="Hexel" width={120} height={40} className="w-28 object-contain" />
        </Link>
        <button type="button" onClick={() => setMenuOpen(false)} className="cursor-pointer rounded-full p-1.5 hover:bg-neutral-100 lg:hidden" aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>

      <p className="px-5 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">{roleLabels[role]} dashboard</p>

      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 pb-4">
        <ul className="flex flex-col gap-0.5">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 font-rubik text-sm font-medium no-underline transition-colors",
                  isActive(item.href) ? "bg-greenx text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-neutral-100 p-3">
        <Link href="/courses" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-600 no-underline hover:bg-neutral-100">
          <Globe className="size-4.5" />
          Browse courses
        </Link>
        <button type="button" onClick={handleLogout} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">
          <LogOut className="size-4.5" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    // bg covers the landing page's animated background
    <div className="relative z-10 flex min-h-screen flex-1 bg-neutral-50">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-neutral-200 bg-white lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <aside className="animate-in slide-in-from-right-5 relative h-full w-72 max-w-[85vw] bg-white shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur md:px-8">
          <button type="button" onClick={() => setMenuOpen(true)} className="cursor-pointer rounded-full p-2 hover:bg-neutral-100 lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <p className="truncate font-rubik text-sm font-semibold text-neutral-500">{current?.label}</p>

          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <Link href={`${home}/profile`} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 no-underline hover:bg-neutral-100">
              <Avatar name={user.fullName} />
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="text-sm font-semibold text-neutral-900">{user.fullName}</span>
                <span className="text-xs text-muted-foreground">{roleLabels[role]}</span>
              </span>
            </Link>
          </div>
        </header>

        <div className="w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
          {allowed ? children : <AccessDenied href={home} message={`Your role (${roleLabels[role].toLowerCase()}) does not have access to ${current?.label}.`} />}
        </div>
      </div>
    </div>
  );
}
