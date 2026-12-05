"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Manager, User } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { grantablePermissions, type Permission } from "@/data/permissions";
import type { StaffRole } from "@/services/mockApi";
import { formatDate } from "@/lib/format";
import { roleLabels } from "@/components/dashboard/navigation";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Checkbox } from "@/components/ui/Field";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import StaffForm from "@/components/forms/StaffForm";

type Row = { role: StaffRole; user: User };
type PendingChange = { row: Row; to: StaffRole };

const roleOptions = (["admin", "manager", "instructor"] as StaffRole[]).map((role) => ({ value: role, label: roleLabels[role] }));

// Admin only (permission "team.manage"): assign roles and grant extra access to managers
export default function AdminTeam() {
  const { data, changeStaffRole, setManagerPermissions } = usePlatform();
  const { session } = useAuth();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<PendingChange | null>(null);

  const staff: Row[] = [
    ...data.admins.map((user) => ({ role: "admin" as const, user })),
    ...data.managers.map((user) => ({ role: "manager" as const, user })),
    ...data.instructors.map((user) => ({ role: "instructor" as const, user })),
  ];
  const rows = staff.filter(
    (r) => (roleFilter === "all" || r.role === roleFilter) && `${r.user.fullName} ${r.user.email}`.toLowerCase().includes(search.toLowerCase()),
  );

  async function confirmRoleChange() {
    if (!pending) return;
    try {
      await changeStaffRole(pending.row.user.id, pending.row.role, pending.to);
      showToast(`${pending.row.user.fullName} is now ${roleLabels[pending.to].toLowerCase()}`);
    } catch (error) {
      showToast((error as Error).message, "error");
    }
    setPending(null);
  }

  async function toggleGrant(manager: Manager, permission: Permission) {
    const current = manager.grantedPermissions ?? [];
    const next = current.includes(permission) ? current.filter((p) => p !== permission) : [...current, permission];
    await setManagerPermissions(manager.id, next);
    showToast("Access updated");
  }

  return (
    <div>
      <PageHeader
        title="Team & Roles"
        description="Assign admin, manager and instructor roles. Managers have no access to payments, revenue or settings unless you grant it."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
            Add team member
          </Button>
        }
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search team members" />
        <FilterSelect label="Role" value={roleFilter} onChange={setRoleFilter} options={[{ value: "all", label: "Any role" }, ...roleOptions]} />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => `${row.role}-${row.user.id}`}
        emptyTitle="No team members found"
        columns={[
          {
            header: "Member",
            cell: (row) => (
              <div className="flex items-center gap-3">
                <Avatar name={row.user.fullName} className="size-8" />
                <div>
                  <p className="font-medium text-neutral-900">{row.user.fullName}</p>
                  <p className="text-xs text-muted-foreground">{row.user.email}</p>
                </div>
              </div>
            ),
          },
          {
            header: "Role",
            cell: (row) => {
              const isSelf = row.user.id === session?.userId;
              return (
                <select
                  aria-label={`Role of ${row.user.fullName}`}
                  value={row.role}
                  disabled={isSelf}
                  title={isSelf ? "You can't change your own role" : undefined}
                  onChange={(e) => setPending({ row, to: e.target.value as StaffRole })}
                  className="h-9 rounded-full border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              );
            },
          },
          {
            header: "Extra access",
            cell: (row) => {
              if (row.role === "admin") return <span className="text-muted-foreground">Full access</span>;
              if (row.role === "instructor") return <span className="text-muted-foreground">Own courses only</span>;
              const manager = row.user as Manager;
              return (
                <div className="flex flex-col gap-1">
                  {grantablePermissions.map((g) => (
                    <Checkbox
                      key={g.permission}
                      label={g.label}
                      title={g.description}
                      checked={manager.grantedPermissions?.includes(g.permission) ?? false}
                      onChange={() => toggleGrant(manager, g.permission)}
                    />
                  ))}
                </div>
              );
            },
          },
          { header: "Status", cell: (row) => <StatusBadge status={row.user.status} /> },
          { header: "Joined", cell: (row) => formatDate(row.user.joinedAt) },
        ]}
      />

      {adding && <StaffForm onClose={() => setAdding(false)} />}

      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        onConfirm={confirmRoleChange}
        title="Change role"
        message={pending ? `Change ${pending.row.user.fullName} from ${roleLabels[pending.row.role].toLowerCase()} to ${roleLabels[pending.to].toLowerCase()}?` : ""}
        confirmLabel="Change role"
      />
    </div>
  );
}
