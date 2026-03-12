import React, { useState, useMemo, useCallback } from "react";
import { useListContacts, useCreateContact, useUpdateContact, useDeleteContact } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn, type KanbanLane } from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Building2, Mail, MoreHorizontal, Phone, Trash2, User, Users, Download, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { usePersistentFilters } from "@/hooks/use-persistent-filters";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";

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
  city?: string;
  address?: string;
  currentBalance: number;
  status: string;
  createdAt?: string;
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
    header: "City",
    accessorKey: "city",
    cell: (c) => <span className="text-sm text-muted-foreground">{c.city || "-"}</span>,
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

function exportToCsv(contacts: Contact[]) {
  const headers = ["Code", "Company", "First Name", "Last Name", "Type", "Email", "Phone", "ICE", "City", "Status"];
  const rows = contacts.map((c) => [c.code, c.companyName || "", c.firstName || "", c.lastName || "", c.type, c.email || "", c.phone || "", c.ice || "", c.city || "", c.status]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `contacts-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Contacts() {
  const [filters, setFilter] = usePersistentFilters("contacts", { search: "", type: "all", city: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());

  const { data: response, isLoading } = useListContacts({
    search: filters.search || undefined,
    type: filters.type !== "all" ? (filters.type as any) : undefined,
  });
  const contacts = (response?.data || []) as Contact[];
  const updateMutation = useUpdateContact();
  const deleteMutation = useDeleteContact();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const filteredContacts = useMemo(() => {
    if (!filters.city) return contacts;
    return contacts.filter((c) => c.city?.toLowerCase().includes(filters.city.toLowerCase()));
  }, [contacts, filters.city]);

  const cities = useMemo(() => {
    const s = new Set(contacts.map((c) => c.city).filter(Boolean));
    return Array.from(s).sort();
  }, [contacts]);

  const lanes = useMemo(() => buildLanes(filteredContacts), [filteredContacts]);

  const openNewForm = useCallback(() => {
    setEditingContact(null);
    setFormOpen(true);
  }, []);

  useKeyboardShortcuts({
    onNewRecord: openNewForm,
    onEscape: () => {
      if (formOpen) { setFormOpen(false); setEditingContact(null); }
      else if (deleteTarget) { setDeleteTarget(null); }
      else if (previewContact) { setPreviewContact(null); }
    },
  });

  const handleRowAction = (action: "edit" | "duplicate" | "delete", item: Contact) => {
    if (action === "edit") {
      setEditingContact(item);
      setFormOpen(true);
    }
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
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Could not delete contact." });
        },
      }
    );
  };

  const handleBatchDelete = () => {
    selected.forEach((id) => {
      deleteMutation.mutate(
        { id: id as any },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/contacts"] }) },
      );
    });
    setSelected(new Set());
    toast({ title: `${selected.size} contacts deleted` });
  };

  const handleExportCsv = () => {
    const toExport = selected.size > 0 ? filteredContacts.filter((c) => selected.has(c.id)) : filteredContacts;
    exportToCsv(toExport);
  };

  const filterSlot = (
    <div className="flex items-center gap-2">
      <Select value={filters.type} onValueChange={(v) => setFilter("type", v)}>
        <SelectTrigger className="w-[140px] h-9 text-sm bg-muted/50">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Contacts</SelectItem>
          <SelectItem value="customer">Customers</SelectItem>
          <SelectItem value="supplier">Suppliers</SelectItem>
        </SelectContent>
      </Select>
      {cities.length > 0 && (
        <Select value={filters.city || "__all__"} onValueChange={(v) => setFilter("city", v === "__all__" ? "" : v)}>
          <SelectTrigger className="w-[140px] h-9 text-sm bg-muted/50">
            <SelectValue placeholder="All Cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Cities</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c as string} value={c as string}>{c as string}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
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
    </div>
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
        moduleKey="contacts"
        title="Directory"
        subtitle="Manage customers, suppliers, and partners."
        icon={Users}
        breadcrumbs={[{ label: "Contacts" }]}
        searchPlaceholder="Search by name, ICE, or email..."
        searchValue={filters.search}
        onSearchChange={(v) => setFilter("search", v)}
        filterSlot={filterSlot}
        data={filteredContacts}
        loading={isLoading}
        columns={contactColumns}
        onRowAction={handleRowAction}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        enabledViews={["list", "grid", "kanban"]}
        lanes={lanes}
        renderCard={(c) => <ContactCard contact={c} onPreview={setPreviewContact} onEdit={(ct) => { setEditingContact(ct); setFormOpen(true); }} onDelete={setDeleteTarget} />}
        actions={
          <Button onClick={openNewForm} size="sm" className="shadow-md shadow-primary/20">
            <Plus className="w-4 h-4 mr-1.5" /> New Contact
          </Button>
        }
        emptyIcon={Building2}
        emptyTitle="No contacts found"
        emptyDescription="Create your first customer or supplier."
        emptyCta={
          <Button onClick={openNewForm} size="sm">
            <Plus className="w-4 h-4 mr-1.5" /> Add Contact
          </Button>
        }
      />

      <AnimatePresence>{batchBar}</AnimatePresence>

      <QuickPreviewPanel contact={previewContact} onClose={() => setPreviewContact(null)} onEdit={(c) => { setEditingContact(c); setFormOpen(true); setPreviewContact(null); }} />

      <ContactFormSheet
        open={formOpen}
        onOpenChange={(v) => { setFormOpen(v); if (!v) setEditingContact(null); }}
        editingContact={editingContact}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Delete Contact"
        description={`Are you sure you want to delete "${deleteTarget?.companyName || `${deleteTarget?.firstName} ${deleteTarget?.lastName}`}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "active") return (
    <Badge className="bg-success/10 text-success border border-success/20 hover:bg-success/15 font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />Active
    </Badge>
  );
  if (status === "inactive") return (
    <Badge className="bg-muted text-muted-foreground border border-border hover:bg-muted/80 font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 mr-1.5" />Inactive
    </Badge>
  );
  return (
    <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/15 font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-destructive mr-1.5" />Blocked
    </Badge>
  );
}

function ContactCard({ contact, onPreview, onEdit, onDelete }: { contact: Contact; onPreview: (c: Contact) => void; onEdit: (c: Contact) => void; onDelete: (c: Contact) => void }) {
  return (
    <div
      className="p-4 rounded-xl border border-border bg-white hover:shadow-md transition-all cursor-pointer"
      onClick={() => onPreview(contact)}
    >
      <div className="flex items-start justify-between mb-3">
        <Avatar className="h-10 w-10 border">
          <AvatarFallback className="bg-primary/5 text-primary font-medium text-xs">
            {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || "C")}
          </AvatarFallback>
        </Avatar>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(contact); }}>Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); onDelete(contact); }}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="font-semibold text-sm">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</p>
      <p className="text-xs text-muted-foreground font-mono">{contact.code}</p>
      <div className="mt-2 flex items-center gap-2">
        <Badge variant="outline" className="text-xs capitalize">{contact.type}</Badge>
        <StatusBadge status={contact.status} />
      </div>
      {contact.city && <p className="text-xs text-muted-foreground mt-2">{contact.city}</p>}
    </div>
  );
}

function QuickPreviewPanel({ contact, onClose, onEdit }: { contact: Contact | null; onClose: () => void; onEdit: (c: Contact) => void }) {
  if (!contact) return null;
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
            <h3 className="text-lg font-display font-bold">Contact Details</h3>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="h-14 w-14 border">
              <AvatarFallback className="bg-primary/5 text-primary font-semibold text-lg">
                {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || "C")}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-lg">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</p>
              <p className="text-sm text-muted-foreground font-mono">{contact.code}</p>
            </div>
          </div>
          <div className="space-y-4">
            <InfoItem label="Type" value={contact.type} />
            <InfoItem label="Status" value={contact.status} />
            <InfoItem label="Email" value={contact.email} />
            <InfoItem label="Phone" value={contact.phone} />
            <InfoItem label="ICE" value={contact.ice} />
            <InfoItem label="City" value={contact.city} />
            <InfoItem label="Address" value={contact.address} />
            <InfoItem label="Balance" value={contact.currentBalance?.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })} />
            {contact.createdAt && <InfoItem label="Created" value={format(new Date(contact.createdAt), "MMM d, yyyy")} />}
          </div>
          <div className="mt-6 pt-4 border-t">
            <Button size="sm" onClick={() => onEdit(contact)} className="w-full">Edit Contact</Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function InfoItem({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="text-sm mt-0.5">{value || "-"}</p>
    </div>
  );
}

function Plus(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
}

function ContactFormSheet({ open, onOpenChange, editingContact }: { open: boolean; onOpenChange: (v: boolean) => void; editingContact: Contact | null }) {
  const createMutation = useCreateContact();
  const updateMutation = useUpdateContact();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: any = {
      type: fd.get("type") as string,
      entityType: fd.get("entityType") as string,
      companyName: fd.get("companyName") as string,
      firstName: fd.get("firstName") as string,
      lastName: fd.get("lastName") as string,
      email: fd.get("email") as string,
      phone: fd.get("phone") as string,
      ice: fd.get("ice") as string,
      city: fd.get("city") as string,
      address: fd.get("address") as string,
      vatSubject: true,
    };

    if (editingContact) {
      updateMutation.mutate(
        { id: editingContact.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
            onOpenChange(false);
            toast({ title: "Contact updated" });
          },
          onError: () => toast({ variant: "destructive", title: "Update failed" }),
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
            onOpenChange(false);
            toast({ title: "Contact created successfully" });
          },
          onError: () => toast({ variant: "destructive", title: "Creation failed" }),
        }
      );
    }
  };

  const isSubmitting = editingContact ? updateMutation.isPending : createMutation.isPending;

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={editingContact ? "Edit Contact" : "New Contact"}
      description={editingContact ? "Update the contact details." : "Create a new customer or supplier record."}
      submitLabel={isSubmitting ? "Saving..." : "Save Contact"}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Type</Label>
          <Select name="type" defaultValue={editingContact?.type || "customer"}>
            <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="supplier">Supplier</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Entity</Label>
          <Select name="entityType" defaultValue={editingContact?.entityType || "company"}>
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
        <Input id="companyName" name="companyName" required className="bg-muted/50" defaultValue={editingContact?.companyName || ""} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" name="firstName" className="bg-muted/50" defaultValue={editingContact?.firstName || ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name</Label>
          <Input id="lastName" name="lastName" className="bg-muted/50" defaultValue={editingContact?.lastName || ""} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" className="bg-muted/50" defaultValue={editingContact?.email || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" className="bg-muted/50" defaultValue={editingContact?.phone || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="ice">ICE</Label>
        <Input id="ice" name="ice" className="bg-muted/50" defaultValue={editingContact?.ice || ""} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" className="bg-muted/50" defaultValue={editingContact?.city || ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" className="bg-muted/50" defaultValue={editingContact?.address || ""} />
        </div>
      </div>
    </FormSheet>
  );
}
