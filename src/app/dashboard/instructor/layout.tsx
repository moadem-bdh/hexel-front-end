import DashboardShell from "@/components/dashboard/DashboardShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell roles={["instructor"]}>{children}</DashboardShell>;
}
