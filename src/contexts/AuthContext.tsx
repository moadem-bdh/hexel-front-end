"use client";

// AUTH CONTEXT (FRONTEND DEMONSTRATION ONLY)
// Keeps the logged-in user in localStorage. This is NOT secure authentication:
// it only lets you try the platform as a student, instructor, manager or admin.

import { createContext, useContext, type PropsWithChildren } from "react";
import type { AuthSession, Manager, Role, User } from "@/data/types";
import { can as roleCan, type Permission } from "@/data/permissions";
import { getUser } from "@/data/selectors";
import { usePlatform } from "@/contexts/PlatformContext";
import * as api from "@/services/mockApi";
import { createPersistentStore, useHydrated } from "@/lib/persistentStore";

const sessionStore = createPersistentStore<AuthSession | null>("hexel-session", () => null);

export const dashboardHome: Record<Role, string> = {
  student: "/dashboard/student",
  instructor: "/dashboard/instructor",
  admin: "/dashboard/management",
  manager: "/dashboard/management",
};

type UserCollection = "students" | "instructors" | "admins" | "managers";

function useAuthState() {
  const { data, addItem, updateItem } = usePlatform();
  const session = sessionStore.useStore();
  const ready = useHydrated();

  function saveSession(next: AuthSession | null) {
    sessionStore.setState(() => next);
  }

  const user: User | undefined = session ? getUser(data, session.userId, session.role) : undefined;

  async function login(email: string, password: string) {
    const next = await api.loginUser(data, email, password);
    saveSession(next);
    return next;
  }

  async function register(input: { fullName: string; email: string; phone: string; password: string }) {
    const student = await api.registerStudent(data, input);
    addItem("students", student);
    const next: AuthSession = { userId: student.id, role: "student" };
    saveSession(next);
    return next;
  }

  async function logout() {
    await api.logoutUser();
    saveSession(null);
  }

  async function resetPassword(email: string, password: string) {
    const result = await api.resetPassword(data, email, password);
    const collection = `${result.role}s` as UserCollection;
    const account = data[collection].find((u) => u.email === email);
    if (account) updateItem(collection, account.id, { password });
  }

  async function updateProfile(patch: Partial<User>) {
    if (!session) return;
    const result = await api.updateProfile(session.role, session.userId, patch);
    updateItem(`${session.role}s` as UserCollection, session.userId, result.patch);
  }

  // Permission check for the logged-in user, including what the admin granted them
  function can(permission: Permission) {
    const granted = session?.role === "manager" ? (user as Manager | undefined)?.grantedPermissions : undefined;
    return roleCan(session?.role, permission, granted);
  }

  return {
    session,
    role: session?.role,
    user,
    // `ready` is false until the saved session has been read
    ready,
    login,
    register,
    logout,
    resetPassword,
    updateProfile,
    can,
  };
}

type AuthContextType = ReturnType<typeof useAuthState>;

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const value = useAuthState();
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
