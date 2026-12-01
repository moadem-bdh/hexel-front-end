import DashboardShell from "@/components/dashboard/DashboardShell";

// Shared by managers and admins; what each one sees is set in src/data/permissions.ts
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell roles={["manager", "admin"]}>{children}</DashboardShell>;
}
