import React, { useState } from "react";
import { useListUsers, useCreateUser, useDeleteUser } from "@workspace/api-client-react";
import { format } from "date-fns";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn } from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Phone, Shield, Users as UsersIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface UserRecord {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  roleName?: string;
  isActive: boolean;
  createdAt?: string;
}

const userColumns: ListColumn<UserRecord>[] = [
  {
    header: "User",
    accessorKey: "fullName",
    sortable: true,
    cell: (u) => (
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10 border shadow-sm">
          <AvatarFallback className="bg-primary/5 text-primary font-medium">
            {u.fullName.split(" ").map((n) => n[0]).join("").substring(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium">{u.fullName}</p>
          <p className="text-xs text-muted-foreground">@{u.username}</p>
        </div>
      </div>
    ),
  },
  {
    header: "Role",
    accessorKey: "roleName",
    cell: (u) => (
      <div className="flex items-center gap-1.5 text-sm">
        <Shield className="w-3.5 h-3.5 text-muted-foreground" />
        {u.roleName || "Standard User"}
      </div>
    ),
  },
  {
    header: "Contact",
    cell: (u) => (
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Mail className="w-3 h-3" /> {u.email}
        </div>
        {u.phone && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Phone className="w-3 h-3" /> {u.phone}
          </div>
        )}
      </div>
    ),
  },
  {
    header: "Status",
    accessorKey: "isActive",
    cell: (u) => (
      <Badge variant="outline" className={u.isActive ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}>
        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${u.isActive ? "bg-success" : "bg-muted-foreground/50"}`} />
        {u.isActive ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    header: "Joined",
    accessorKey: "createdAt",
    sortable: true,
    cell: (u) => (
      <span className="text-sm text-muted-foreground">
        {u.createdAt ? format(new Date(u.createdAt), "MMM d, yyyy") : "-"}
      </span>
    ),
  },
];

export default function Users() {
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);

  const { data: response, isLoading } = useListUsers({ search });
  const users = (response?.data || []) as UserRecord[];
  const deleteMutation = useDeleteUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRowAction = (action: "edit" | "duplicate" | "delete", item: UserRecord) => {
    if (action === "delete") setDeleteTarget(item);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/users"] });
          toast({ title: "User deleted", description: `${deleteTarget.fullName} has been removed.` });
          setDeleteTarget(null);
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Could not delete user." });
        },
      }
    );
  };

  return (
    <>
      <PageShell
        moduleKey="users"
        title="Users & Roles"
        subtitle="Manage system access and team members."
        icon={UsersIcon}
        breadcrumbs={[{ label: "Users & Roles" }]}
        searchPlaceholder="Search users by name or email..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <Button className="shadow-lg shadow-primary/20" onClick={() => setFormOpen(true)}>
            + Add User
          </Button>
        }
        data={users}
        loading={isLoading}
        columns={userColumns}
        onRowAction={handleRowAction}
        selectable
        enabledViews={["list"]}
        emptyTitle="No users found"
        emptyDescription="Add team members to get started."
      />

      <UserFormSheet open={formOpen} onOpenChange={setFormOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete User"
        description={`Are you sure you want to delete ${deleteTarget?.fullName || "this user"}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </>
  );
}

function UserFormSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createMutation = useCreateUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      username: fd.get("username") as string,
      fullName: fd.get("fullName") as string,
      email: fd.get("email") as string,
      password: fd.get("password") as string,
      isActive: true,
    };
    createMutation.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/users"] });
          onOpenChange(false);
          toast({ title: "User created successfully" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Creation failed" });
        },
      }
    );
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Create New User"
      description="Add a new member to your organization."
      submitLabel={createMutation.isPending ? "Creating..." : "Create User"}
      isSubmitting={createMutation.isPending}
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input id="fullName" name="fullName" required placeholder="Jane Doe" className="bg-muted/50" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" required placeholder="janedoe" className="bg-muted/50" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" name="email" type="email" required placeholder="jane@company.com" className="bg-muted/50" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Temporary Password</Label>
        <Input id="password" name="password" type="password" required className="bg-muted/50" />
      </div>
    </FormSheet>
  );
}
