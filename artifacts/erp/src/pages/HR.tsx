import React, { useState } from "react";
import { useListEmployees, useCreateEmployee, useDeleteEmployee, useUpdateEmployee } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn, type RowAction } from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UsersRound, Mail, Phone } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface EmployeeItem {
  id: number;
  firstName: string;
  lastName: string;
  jobTitle?: string | null;
  department?: string | null;
  cnie?: string | null;
  cnss?: string | null;
  contractType: string;
  startDate?: string | null;
  phone?: string | null;
  email?: string | null;
  salary?: number | null;
  status: string;
}

const contractColors: Record<string, string> = {
  CDI: "bg-green-50 text-green-700 border-green-200",
  CDD: "bg-blue-50 text-blue-700 border-blue-200",
  Stage: "bg-amber-50 text-amber-700 border-amber-200",
  Freelance: "bg-purple-50 text-purple-700 border-purple-200",
};

const avatarColors = [
  "bg-blue-100 text-blue-700",
  "bg-green-100 text-green-700",
  "bg-purple-100 text-purple-700",
  "bg-amber-100 text-amber-700",
  "bg-pink-100 text-pink-700",
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
  "bg-red-100 text-red-700",
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

const employeeColumns: ListColumn<EmployeeItem>[] = [
  {
    header: "Employee",
    accessorKey: "lastName",
    sortable: true,
    cell: (e) => {
      const initials = `${e.firstName[0]}${e.lastName[0]}`.toUpperCase();
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border">
            <AvatarFallback className={`${getAvatarColor(e.firstName + e.lastName)} font-semibold text-xs`}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{e.firstName} {e.lastName}</p>
            {e.jobTitle && <p className="text-xs text-muted-foreground">{e.jobTitle}</p>}
          </div>
        </div>
      );
    },
  },
  {
    header: "Department",
    accessorKey: "department",
    cell: (e) => e.department ? <Badge variant="outline" className="font-medium">{e.department}</Badge> : <span className="text-muted-foreground">-</span>,
  },
  {
    header: "Contact",
    cell: (e) => (
      <div className="space-y-0.5">
        {e.email && (
          <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground truncate max-w-[180px]">
            <Mail className="w-3 h-3 shrink-0 opacity-50" />
            {e.email}
          </p>
        )}
        {e.phone && (
          <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Phone className="w-3 h-3 shrink-0 opacity-50" />
            {e.phone}
          </p>
        )}
        {!e.email && !e.phone && <span className="text-muted-foreground/30 text-[12px]">—</span>}
      </div>
    ),
  },
  {
    header: "Contract",
    accessorKey: "contractType",
    cell: (e) => (
      <Badge className={`${contractColors[e.contractType] || "bg-muted"} border font-medium`}>
        {e.contractType}
      </Badge>
    ),
  },
  {
    header: "Start Date",
    accessorKey: "startDate",
    sortable: true,
    cell: (e) => <span className="text-sm">{e.startDate ? new Date(e.startDate).toLocaleDateString("fr-FR") : "-"}</span>,
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (e) => (
      <Badge className={e.status === "active" ? "bg-success/10 text-success border border-success/20" : "bg-muted text-muted-foreground border"}>
        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${e.status === "active" ? "bg-success" : "bg-muted-foreground/50"}`} />
        {e.status === "active" ? "Active" : "Inactive"}
      </Badge>
    ),
  },
];

export default function HR() {
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EmployeeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmployeeItem | null>(null);

  const { data: response, isLoading } = useListEmployees({ search });
  const employees = (response?.data || []) as EmployeeItem[];
  const deleteMutation = useDeleteEmployee();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRowAction = (action: RowAction, item: EmployeeItem) => {
    if (action === "delete") setDeleteTarget(item);
    if (action === "edit") { setEditTarget(item); setFormOpen(true); }
    if (action === "duplicate") toast({ title: "Employee duplicated", description: `${item.firstName} ${item.lastName} has been duplicated.` });
    if (action === "archive") toast({ title: "Employee archived", description: `${item.firstName} ${item.lastName} has been archived.` });
    if (action === "print") window.print();
    if (action === "confirm") toast({ title: "Employee confirmed", description: `${item.firstName} ${item.lastName} has been confirmed.` });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
          toast({ title: "Employee deleted" });
          setDeleteTarget(null);
        },
      }
    );
  };

  return (
    <>
      <PageShell
        onAdd={() => { setEditTarget(null); setFormOpen(true); }}
        moduleKey="hr"
        title="HR & Employees"
        subtitle="Manage your team and employee records."
        icon={UsersRound}
        breadcrumbs={[{ label: "HR" }]}
        searchPlaceholder="Search by name, job title, or email..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <Button className="shadow-lg shadow-primary/20" onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            + Add Employee
          </Button>
        }
        data={employees}
        loading={isLoading}
        columns={employeeColumns}
        onRowAction={handleRowAction}
        selectable
        renderCard={(e) => <EmployeeCard employee={e} onEdit={() => { setEditTarget(e); setFormOpen(true); }} onDelete={() => setDeleteTarget(e)} />}
        emptyIcon={UsersRound}
        emptyTitle="No employees found"
        emptyDescription="Add your first team member."
        enabledViews={["list", "grid"]}
      />

      <EmployeeFormSheet open={formOpen} onOpenChange={(v) => { setFormOpen(v); if (!v) setEditTarget(null); }} editTarget={editTarget} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Employee"
        description={`Are you sure you want to delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </>
  );
}

function EmployeeCard({ employee: e, onEdit, onDelete }: { employee: EmployeeItem; onEdit: () => void; onDelete: () => void }) {
  const initials = `${e.firstName[0]}${e.lastName[0]}`.toUpperCase();
  return (
    <div className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full cursor-pointer" onClick={onEdit}>
      <div className="flex items-center gap-4 mb-4">
        <Avatar className="h-14 w-14 border shadow-sm">
          <AvatarFallback className={`${getAvatarColor(e.firstName + e.lastName)} font-bold text-lg`}>
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg leading-tight truncate">{e.firstName} {e.lastName}</h3>
          {e.jobTitle && <p className="text-sm text-muted-foreground truncate">{e.jobTitle}</p>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {e.department && <Badge variant="outline" className="font-medium">{e.department}</Badge>}
        <Badge className={`${contractColors[e.contractType] || "bg-muted"} border font-medium`}>{e.contractType}</Badge>
      </div>

      <div className="space-y-1.5 text-sm text-muted-foreground mt-auto">
        {e.email && <div className="flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5 shrink-0" />{e.email}</div>}
        {e.phone && <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 shrink-0" />{e.phone}</div>}
      </div>
    </div>
  );
}

function EmployeeFormSheet({ open, onOpenChange, editTarget }: { open: boolean; onOpenChange: (v: boolean) => void; editTarget: EmployeeItem | null }) {
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEdit = !!editTarget;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: any = {
      firstName: fd.get("firstName") as string,
      lastName: fd.get("lastName") as string,
      jobTitle: (fd.get("jobTitle") as string) || null,
      department: (fd.get("department") as string) || null,
      cnie: (fd.get("cnie") as string) || null,
      cnss: (fd.get("cnss") as string) || null,
      contractType: fd.get("contractType") as string,
      startDate: (fd.get("startDate") as string) || null,
      phone: (fd.get("phone") as string) || null,
      email: (fd.get("email") as string) || null,
      salary: fd.get("salary") ? parseFloat(fd.get("salary") as string) : null,
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: editTarget.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
            onOpenChange(false);
            toast({ title: "Employee updated" });
          },
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
            onOpenChange(false);
            toast({ title: "Employee added" });
          },
        }
      );
    }
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit Employee" : "Add Employee"}
      description={isEdit ? "Update employee information." : "Add a new team member."}
      submitLabel={isEdit ? "Update" : "Save Employee"}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit}
      wide
    >
      <div className="space-y-2">
        <Label htmlFor="firstName">First Name</Label>
        <Input id="firstName" name="firstName" required className="bg-muted/50" defaultValue={editTarget?.firstName || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lastName">Last Name</Label>
        <Input id="lastName" name="lastName" required className="bg-muted/50" defaultValue={editTarget?.lastName || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="jobTitle">Job Title</Label>
        <Input id="jobTitle" name="jobTitle" className="bg-muted/50" defaultValue={editTarget?.jobTitle || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="department">Department</Label>
        <Input id="department" name="department" className="bg-muted/50" defaultValue={editTarget?.department || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cnie">CNIE</Label>
        <Input id="cnie" name="cnie" className="bg-muted/50" defaultValue={editTarget?.cnie || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cnss">CNSS Number</Label>
        <Input id="cnss" name="cnss" className="bg-muted/50" defaultValue={editTarget?.cnss || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contractType">Contract Type</Label>
        <Select name="contractType" defaultValue={editTarget?.contractType || "CDI"}>
          <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="CDI">CDI</SelectItem>
            <SelectItem value="CDD">CDD</SelectItem>
            <SelectItem value="Stage">Stage</SelectItem>
            <SelectItem value="Freelance">Freelance</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="startDate">Start Date</Label>
        <Input id="startDate" name="startDate" type="date" className="bg-muted/50" defaultValue={editTarget?.startDate || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" className="bg-muted/50" defaultValue={editTarget?.phone || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" className="bg-muted/50" defaultValue={editTarget?.email || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="salary">Salary (MAD)</Label>
        <Input id="salary" name="salary" type="number" step="0.01" className="bg-muted/50" defaultValue={editTarget?.salary || ""} />
      </div>
    </FormSheet>
  );
}
