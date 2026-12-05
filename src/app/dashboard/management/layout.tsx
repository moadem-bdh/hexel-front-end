import DashboardShell from "@/components/dashboard/DashboardShell";

// Shared by admins and managers; what each one sees is set in src/data/permissions.ts
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell roles={["admin", "manager"]}>{children}</DashboardShell>;
}
