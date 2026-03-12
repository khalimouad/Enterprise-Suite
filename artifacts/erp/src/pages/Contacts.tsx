import React, { useState } from "react";
import { useListContacts, useCreateContact, useDeleteContact } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn, type KanbanLane } from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Building2, Mail, MoreHorizontal, Phone, Trash2, User, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface Contact {
  id: string;
  companyName?: string;
  firstName?: string;
  lastName?: string;
  code: string;
  type: string;
  entityType: string;
  email?: string;
  phone?: string;
  ice?: string;
  currentBalance: number;
  status: string;
}

const contactColumns: ListColumn<Contact>[] = [
  {
    header: "Name",
    accessorKey: "companyName",
    sortable: true,
    cell: (c) => (
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10 border border-border">
          <AvatarFallback className="bg-primary/5 text-primary font-medium text-xs">
            {c.companyName ? c.companyName.substring(0, 2).toUpperCase() : (c.firstName?.[0] || "C")}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold">{c.companyName || `${c.firstName} ${c.lastName}`}</p>
          <p className="text-xs text-muted-foreground font-mono">{c.code}</p>
        </div>
      </div>
    ),
  },
  {
    header: "Type",
    accessorKey: "type",
    cell: (c) => (
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium capitalize flex items-center gap-1.5">
          {c.entityType === "company" ? <Building2 className="w-3 h-3 text-muted-foreground" /> : <User className="w-3 h-3 text-muted-foreground" />}
          {c.type}
        </span>
        {c.ice && <span className="text-xs text-muted-foreground border px-1.5 rounded bg-muted w-fit">ICE: {c.ice}</span>}
      </div>
    ),
  },
  {
    header: "Contact",
    cell: (c) => (
      <div className="space-y-1">
        {c.email && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate max-w-[200px]" title={c.email}>
            <Mail className="w-3 h-3 shrink-0" /> {c.email}
          </div>
        )}
        {c.phone && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Phone className="w-3 h-3 shrink-0" /> {c.phone}
          </div>
        )}
      </div>
    ),
  },
  {
    header: "Balance",
    accessorKey: "currentBalance",
    sortable: true,
    cell: (c) => (
      <span className={`text-sm font-semibold ${c.currentBalance > 0 ? "text-destructive" : c.currentBalance < 0 ? "text-success" : "text-muted-foreground"}`}>
        {c.currentBalance.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
      </span>
    ),
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (c) => <StatusBadge status={c.status} />,
  },
];

function buildLanes(contacts: Contact[]): KanbanLane<Contact>[] {
  return [
    { id: "active", label: "Active", items: contacts.filter((c) => c.status === "active") },
    { id: "inactive", label: "Inactive", items: contacts.filter((c) => c.status === "inactive") },
    { id: "blocked", label: "Blocked", items: contacts.filter((c) => c.status === "blocked") },
  ];
}

export default function Contacts() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"all" | "customer" | "supplier">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);

  const { data: response, isLoading } = useListContacts({ search, type });
  const contacts = (response?.data || []) as Contact[];
  const deleteMutation = useDeleteContact();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRowAction = (action: "edit" | "duplicate" | "delete", item: Contact) => {
    if (action === "delete") setDeleteTarget(item);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
          toast({ title: "Contact deleted" });
          setDeleteTarget(null);
        },
      }
    );
  };

  return (
    <>
      <PageShell
        moduleKey="contacts"
        title="Directory"
        subtitle="Manage customers, suppliers, and partners."
        icon={Users}
        breadcrumbs={[{ label: "Contacts" }]}
        searchPlaceholder="Search by name, ICE, or email..."
        searchValue={search}
        onSearchChange={setSearch}
        filterSlot={
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="customer">Customers</SelectItem>
              <SelectItem value="supplier">Suppliers</SelectItem>
            </SelectContent>
          </Select>
        }
        actions={
          <Button className="shadow-lg shadow-primary/20" onClick={() => setFormOpen(true)}>
            + New Contact
          </Button>
        }
        data={contacts}
        loading={isLoading}
        columns={contactColumns}
        onRowAction={handleRowAction}
        selectable
        renderCard={(c) => <ContactCard contact={c} onDelete={() => setDeleteTarget(c)} />}
        lanes={buildLanes(contacts)}
        emptyIcon={Building2}
        emptyTitle="No contacts found"
        emptyDescription="Try adjusting your search or add a new contact."
        enabledViews={["list", "grid", "kanban"]}
      />

      <ContactFormSheet open={formOpen} onOpenChange={setFormOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Contact"
        description={`Are you sure you want to delete ${deleteTarget?.companyName || deleteTarget?.firstName || "this contact"}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </>
  );
}

function ContactCard({ contact: c, onDelete }: { contact: Contact; onDelete: () => void }) {
  return (
    <div className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <Avatar className="h-12 w-12 border shadow-sm">
          <AvatarFallback className="bg-primary/5 text-primary font-bold">
            {c.companyName ? c.companyName.substring(0, 2).toUpperCase() : (c.firstName?.[0] || "C")}
          </AvatarFallback>
        </Avatar>
        <div className="flex items-center gap-2">
          <StatusBadge status={c.status} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="text-destructive cursor-pointer focus:bg-destructive/5 focus:text-destructive" onClick={onDelete}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="mb-4 flex-1">
        <h3 className="font-bold text-lg leading-tight truncate">{c.companyName || `${c.firstName} ${c.lastName}`}</h3>
        <p className="text-xs text-muted-foreground mt-1 capitalize font-medium tracking-wide">{c.type} · {c.entityType}</p>
      </div>
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="w-4 h-4" />
          <span className="truncate">{c.email || "-"}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="w-4 h-4" />
          <span>{c.phone || "-"}</span>
        </div>
      </div>
      <div className="pt-4 border-t flex items-center justify-between mt-auto">
        <span className="text-xs font-semibold bg-muted px-2 py-1 rounded-md border">{c.code}</span>
        <span className={`text-xs font-semibold ${c.currentBalance > 0 ? "text-destructive" : "text-muted-foreground"}`}>
          {c.currentBalance.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
        </span>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "active")
    return (
      <Badge className="bg-success/10 text-success border border-success/20 hover:bg-success/15 font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />Active
      </Badge>
    );
  if (status === "inactive")
    return (
      <Badge className="bg-muted text-muted-foreground border hover:bg-muted font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 mr-1.5" />Inactive
      </Badge>
    );
  return (
    <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/15 font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-destructive mr-1.5" />Blocked
    </Badge>
  );
}

function ContactFormSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createMutation = useCreateContact();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      type: fd.get("type") as "customer" | "supplier",
      entityType: fd.get("entityType") as "individual" | "company",
      companyName: fd.get("companyName") as string,
      email: fd.get("email") as string,
      phone: fd.get("phone") as string,
      vatSubject: true,
    };
    createMutation.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
          onOpenChange(false);
          toast({ title: "Success", description: "Contact created successfully." });
        },
      }
    );
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title="New Contact"
      description="Create a new customer or supplier record."
      submitLabel="Save Contact"
      isSubmitting={createMutation.isPending}
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Type</Label>
          <Select name="type" defaultValue="customer">
            <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="supplier">Supplier</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Entity</Label>
          <Select name="entityType" defaultValue="company">
            <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="companyName">Company Name / Full Name</Label>
        <Input id="companyName" name="companyName" required className="bg-muted/50" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" className="bg-muted/50" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" className="bg-muted/50" />
      </div>
    </FormSheet>
  );
}
