"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Notification } from "@/data/types";

export default function NotificationBell() {
  const { data, markNotificationsRead } = usePlatform();
  const { session } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const notifications = data.notifications
    .filter((n) => n.userId === session?.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unread = notifications.filter((n) => !n.read);

  function openNotification(notification: Notification) {
    markNotificationsRead([notification.id]);
    setOpen(false);
    if (notification.link) router.push(notification.link);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Notifications (${unread.length} unread)`}
        aria-expanded={open}
        className="relative flex size-10 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100"
      >
        <Bell className="size-5" />
        {unread.length > 0 && (
          <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-greenx text-[10px] font-bold text-white">
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* click outside to close */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
              <p className="font-rubik text-sm font-bold">Notifications</p>
              {unread.length > 0 && (
                <button
                  type="button"
                  onClick={() => markNotificationsRead(unread.map((n) => n.id))}
                  className="cursor-pointer text-xs font-medium text-greenx hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>
            <ul className="max-h-96 overflow-y-auto">
              {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted-foreground">No notifications yet</li>}
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => openNotification(notification)}
                    className={cn(
                      "flex w-full cursor-pointer gap-3 border-b border-neutral-50 px-4 py-3 text-left transition-colors hover:bg-neutral-50",
                      !notification.read && "bg-greenx/5",
                    )}
                  >
                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", notification.read ? "bg-transparent" : "bg-greenx")} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-neutral-900">{notification.title}</span>
                      <span className="block text-xs text-neutral-600">{notification.message}</span>
                      <span className="mt-1 block text-[11px] text-muted-foreground">{formatDate(notification.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
