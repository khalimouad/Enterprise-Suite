import React, { useState, useCallback } from "react";
import { useListUsers, useListRoles, useCreateUser, useUpdateUser, useDeleteUser } from "@workspace/api-client-react";
import { format } from "date-fns";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn, type RowAction } from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Mail, Phone, Shield, Users as UsersIcon, Download, Trash2, MoreHorizontal, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { AnimatePresence, motion } from "framer-motion";

interface UserRecord {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  roleName?: string;
  roleId?: number;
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

function exportUsersCsv(users: UserRecord[]) {
  const headers = ["Full Name", "Username", "Email", "Phone", "Role", "Status", "Joined"];
  const rows = users.map((u) => [u.fullName, u.username, u.email, u.phone || "", u.roleName || "", u.isActive ? "Active" : "Inactive", u.createdAt ? format(new Date(u.createdAt), "yyyy-MM-dd") : ""]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Users() {
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);
  const [previewUser, setPreviewUser] = useState<UserRecord | null>(null);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());

  const { data: response, isLoading } = useListUsers({ search });
  const users = (response?.data || []) as UserRecord[];
  const deleteMutation = useDeleteUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const openNewForm = useCallback(() => {
    setEditingUser(null);
    setFormOpen(true);
  }, []);

  useKeyboardShortcuts({
    onNewRecord: openNewForm,
    onEscape: () => {
      if (formOpen) { setFormOpen(false); setEditingUser(null); }
      else if (deleteTarget) { setDeleteTarget(null); }
      else if (previewUser) { setPreviewUser(null); }
    },
  });

  const handleRowAction = (action: RowAction, item: UserRecord) => {
    if (action === "edit") {
      setEditingUser(item);
      setFormOpen(true);
    }
    if (action === "delete") setDeleteTarget(item);
    if (action === "duplicate") toast({ title: "User duplicated", description: `${item.fullName || item.email} has been duplicated.` });
    if (action === "archive") toast({ title: "User archived", description: `${item.fullName || item.email} has been archived.` });
    if (action === "print") window.print();
    if (action === "confirm") toast({ title: "User confirmed", description: `${item.fullName || item.email} has been confirmed.` });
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

  const handleBatchDelete = () => {
    selected.forEach((id) => {
      deleteMutation.mutate(
        { id: id as any },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/users"] }) },
      );
    });
    setSelected(new Set());
    toast({ title: `${selected.size} users deleted` });
  };

  const handleExportCsv = () => {
    const toExport = selected.size > 0 ? users.filter((u) => selected.has(u.id)) : users;
    exportUsersCsv(toExport);
  };

  const filterSlot = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 text-sm">
          <Download className="w-4 h-4 mr-1.5" /> Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={handleExportCsv}>Export CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.print()}>Print</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const batchBar = selected.size > 0 && (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-4 z-50"
    >
      <span className="text-sm font-medium">{selected.size} selected</span>
      <Button size="sm" variant="secondary" className="text-xs" onClick={handleExportCsv}>
        <Download className="w-3.5 h-3.5 mr-1" /> Export CSV
      </Button>
      <Button size="sm" variant="destructive" className="text-xs" onClick={handleBatchDelete}>
        <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete Selected
      </Button>
    </motion.div>
  );

  return (
    <>
      <PageShell
        onAdd={openNewForm}
        moduleKey="users"
        title="Users & Roles"
        subtitle="Manage system access and team members."
        icon={UsersIcon}
        breadcrumbs={[{ label: "Users & Roles" }]}
        searchPlaceholder="Search users by name or email..."
        searchValue={search}
        onSearchChange={setSearch}
        filterSlot={filterSlot}
        data={users}
        loading={isLoading}
        columns={userColumns}
        onRowAction={handleRowAction}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        enabledViews={["list", "grid"]}
        renderCard={(u) => <UserCard user={u} onPreview={setPreviewUser} onEdit={(usr) => { setEditingUser(usr); setFormOpen(true); }} onDelete={setDeleteTarget} />}
        actions={
          <Button onClick={openNewForm} size="sm" className="shadow-md shadow-primary/20">
            <Plus className="w-4 h-4 mr-1.5" /> Add User
          </Button>
        }
        emptyIcon={UsersIcon}
        emptyTitle="No users found"
        emptyDescription="Create your first user."
        emptyCta={
          <Button onClick={openNewForm} size="sm">
            <Plus className="w-4 h-4 mr-1.5" /> Add User
          </Button>
        }
      />

      <AnimatePresence>{batchBar}</AnimatePresence>

      <QuickPreviewPanel user={previewUser} onClose={() => setPreviewUser(null)} onEdit={(u) => { setEditingUser(u); setFormOpen(true); setPreviewUser(null); }} />

      <UserFormSheet
        open={formOpen}
        onOpenChange={(v) => { setFormOpen(v); if (!v) setEditingUser(null); }}
        editingUser={editingUser}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Delete User"
        description={`Are you sure you want to delete "${deleteTarget?.fullName}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}

function UserCard({ user, onPreview, onEdit, onDelete }: { user: UserRecord; onPreview: (u: UserRecord) => void; onEdit: (u: UserRecord) => void; onDelete: (u: UserRecord) => void }) {
  return (
    <div
      className="p-4 rounded-xl border border-border bg-white hover:shadow-md transition-all cursor-pointer"
      onClick={() => onPreview(user)}
    >
      <div className="flex items-start justify-between mb-3">
        <Avatar className="h-10 w-10 border">
          <AvatarFallback className="bg-primary/5 text-primary font-medium">
            {user.fullName.split(" ").map((n) => n[0]).join("").substring(0, 2)}
          </AvatarFallback>
        </Avatar>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(user); }}>Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); onDelete(user); }}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="font-semibold text-sm">{user.fullName}</p>
      <p className="text-xs text-muted-foreground">@{user.username}</p>
      <div className="mt-2 flex items-center gap-2">
        <Badge variant="outline" className="text-xs">
          <Shield className="w-3 h-3 mr-1" />
          {user.roleName || "Standard"}
        </Badge>
        <Badge variant="outline" className={user.isActive ? "bg-success/10 text-success border-success/20 text-xs" : "bg-muted text-muted-foreground text-xs"}>
          {user.isActive ? "Active" : "Inactive"}
        </Badge>
      </div>
    </div>
  );
}

function QuickPreviewPanel({ user, onClose, onEdit }: { user: UserRecord | null; onClose: () => void; onEdit: (u: UserRecord) => void }) {
  if (!user) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        className="fixed top-0 right-0 w-[400px] h-full bg-white border-l border-border shadow-2xl z-50 overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-bold">User Details</h3>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="h-14 w-14 border">
              <AvatarFallback className="bg-primary/5 text-primary font-semibold text-lg">
                {user.fullName.split(" ").map((n) => n[0]).join("").substring(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-lg">{user.fullName}</p>
              <p className="text-sm text-muted-foreground">@{user.username}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</p>
              <p className="text-sm mt-0.5">{user.roleName || "Standard User"}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</p>
              <p className="text-sm mt-0.5">{user.email}</p>
            </div>
            {user.phone && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Phone</p>
                <p className="text-sm mt-0.5">{user.phone}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</p>
              <Badge variant="outline" className={`mt-1 ${user.isActive ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}`}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            {user.createdAt && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Joined</p>
                <p className="text-sm mt-0.5">{format(new Date(user.createdAt), "MMM d, yyyy")}</p>
              </div>
            )}
          </div>
          <div className="mt-6 pt-4 border-t">
            <Button size="sm" onClick={() => onEdit(user)} className="w-full">Edit User</Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function Plus(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
}

function UserFormSheet({ open, onOpenChange, editingUser }: { open: boolean; onOpenChange: (v: boolean) => void; editingUser: UserRecord | null }) {
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const { data: roles } = useListRoles();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    if (editingUser) {
      const data: any = {
        fullName: fd.get("fullName") as string,
        email: fd.get("email") as string,
        phone: fd.get("phone") as string,
        roleId: fd.get("roleId") ? Number(fd.get("roleId")) : undefined,
      };
      updateMutation.mutate(
        { id: editingUser.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/users"] });
            onOpenChange(false);
            toast({ title: "User updated" });
          },
          onError: () => toast({ variant: "destructive", title: "Update failed" }),
        }
      );
    } else {
      const data: any = {
        username: fd.get("username") as string,
        fullName: fd.get("fullName") as string,
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        phone: fd.get("phone") as string,
        roleId: fd.get("roleId") ? Number(fd.get("roleId")) : undefined,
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
          onError: () => toast({ variant: "destructive", title: "Creation failed" }),
        }
      );
    }
  };

  const isSubmitting = editingUser ? updateMutation.isPending : createMutation.isPending;
  const roleList = (roles as any)?.data || roles || [];

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={editingUser ? "Edit User" : "Create New User"}
      description={editingUser ? "Update user details." : "Add a new member to your organization."}
      submitLabel={isSubmitting ? "Saving..." : editingUser ? "Save Changes" : "Create User"}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input id="fullName" name="fullName" required placeholder="Jane Doe" className="bg-muted/50" defaultValue={editingUser?.fullName || ""} />
      </div>
      {!editingUser && (
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" name="username" required placeholder="janedoe" className="bg-muted/50" />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" name="email" type="email" required placeholder="jane@company.com" className="bg-muted/50" defaultValue={editingUser?.email || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" placeholder="+212 6..." className="bg-muted/50" defaultValue={editingUser?.phone || ""} />
      </div>
      {!editingUser && (
        <div className="space-y-2">
          <Label htmlFor="password">Temporary Password</Label>
          <Input id="password" name="password" type="password" required className="bg-muted/50" />
        </div>
      )}
      {Array.isArray(roleList) && roleList.length > 0 && (
        <div className="space-y-2">
          <Label>Role</Label>
          <Select name="roleId" defaultValue={editingUser?.roleId?.toString() || ""}>
            <SelectTrigger className="bg-muted/50"><SelectValue placeholder="Select a role" /></SelectTrigger>
            <SelectContent>
              {roleList.map((r: any) => (
                <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </FormSheet>
  );
}
