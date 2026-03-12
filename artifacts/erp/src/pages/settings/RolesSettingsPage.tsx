import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { useListRoles, useCreateRole, useUpdateRole, useDeleteRole, Role } from "@workspace/api-client-react";
import { Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const allPermissions = [
  "contacts.read", "contacts.write", "contacts.delete",
  "users.read", "users.write", "users.delete",
  "settings.read", "settings.write",
  "invoices.read", "invoices.write", "invoices.delete",
];

const columns: ColumnDef<Role>[] = [
  { header: "Role Name", accessorKey: "name", className: "font-medium" },
  { header: "Description", accessorKey: "description", className: "text-slate-500" },
  { 
    header: "Users", 
    cell: (item) => (
      <Badge variant="secondary" className="bg-slate-100 text-slate-700">
        {item.userCount} users
      </Badge>
    ) 
  },
  { 
    header: "Permissions", 
    cell: (item) => (
      <div className="flex flex-wrap gap-1">
        {item.permissions.slice(0, 3).map(p => (
          <Badge key={p} variant="outline" className="text-[10px] uppercase bg-slate-50">{p.split('.')[0]}</Badge>
        ))}
        {item.permissions.length > 3 && (
          <Badge variant="outline" className="text-[10px] bg-slate-50">+{item.permissions.length - 3}</Badge>
        )}
      </div>
    ) 
  }
];

function RoleForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(initialData?.permissions || []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      name: fd.get("name") as string,
      description: fd.get("description") as string,
      permissions: selectedPermissions,
    });
  };

  const togglePermission = (perm: string) => {
    setSelectedPermissions(prev => 
      prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Role Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. Sales Manager" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={initialData?.description || ""} placeholder="What can users with this role do?" className="bg-slate-50 hover-elevate resize-none" rows={2} />
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-100">
        <Label className="text-base font-semibold">Permissions</Label>
        <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto p-1">
          {allPermissions.map((perm) => (
            <div key={perm} className="flex flex-row items-start space-x-3 space-y-0 p-2 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
              <Checkbox 
                id={`perm-${perm}`} 
                checked={selectedPermissions.includes(perm)}
                onCheckedChange={() => togglePermission(perm)}
              />
              <div className="space-y-1 leading-none">
                <Label htmlFor={`perm-${perm}`} className="text-sm font-medium cursor-pointer">
                  {perm}
                </Label>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          {isSubmitting ? "Saving..." : "Save Role"}
        </Button>
      </div>
    </form>
  );
}

export default function RolesSettingsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListRoles();
  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();
  const deleteMutation = useDeleteRole();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleAdd = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
        toast({ title: "Success", description: "Role created successfully." });
      }
    });
  };

  const handleEdit = (id: string | number, data: any) => {
    updateMutation.mutate({ id: Number(id), data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
        toast({ title: "Success", description: "Role updated successfully." });
      }
    });
  };

  const handleDelete = (item: Role) => {
    deleteMutation.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
        toast({ title: "Success", description: "Role deleted successfully." });
      }
    });
  };

  const filteredData = (data || []).filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Roles & Permissions"
      description="Define roles and their access levels."
      icon={Shield}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Users & Security" },
        { label: "Roles & Permissions" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={isLoading}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={RoleForm}
      isSubmitting={isSubmitting}
      identifierField="name"
    />
  );
}
