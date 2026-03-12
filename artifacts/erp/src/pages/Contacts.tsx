import React, { useState, useMemo, useCallback } from "react";
import { useListContacts, useCreateContact, useUpdateContact, useDeleteContact, useListCities } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn, type KanbanLane, type RowAction } from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Building2, Mail, MoreHorizontal, Phone, Trash2, User, Users,
  Download, X, Plus, FileDown, Printer,
} from "lucide-react";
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
    width: "260px",
    cell: (c) => (
      <div className="flex items-center gap-2.5">
        <Avatar className="h-7 w-7 shrink-0">
          <AvatarFallback className="bg-primary/8 text-primary text-[10px] font-semibold">
            {c.companyName ? c.companyName.substring(0, 2).toUpperCase() : (c.firstName?.[0] || "C")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-foreground truncate leading-none">
            {c.companyName || `${c.firstName} ${c.lastName}`}
          </p>
          <p className="text-[11px] text-muted-foreground/60 font-mono mt-0.5">{c.code}</p>
        </div>
      </div>
    ),
  },
  {
    header: "Type",
    accessorKey: "type",
    width: "110px",
    cell: (c) => (
      <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        {c.entityType === "company"
          ? <Building2 className="w-3 h-3 shrink-0" />
          : <User className="w-3 h-3 shrink-0" />}
        <span className="capitalize">{c.type}</span>
      </span>
    ),
  },
  {
    header: "ICE",
    accessorKey: "ice",
    width: "160px",
    cell: (c) => c.ice
      ? <span className="text-[12px] text-muted-foreground font-mono tracking-wide">{c.ice}</span>
      : <span className="text-muted-foreground/30 text-[12px]">—</span>,
  },
  {
    header: "City",
    accessorKey: "city",
    width: "120px",
    cell: (c) => <span className="text-[13px] text-muted-foreground">{c.city || "—"}</span>,
  },
  {
    header: "Contact",
    cell: (c) => (
      <div className="space-y-0.5">
        {c.email && (
          <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground truncate max-w-[200px]">
            <Mail className="w-3 h-3 shrink-0 opacity-50" />
            {c.email}
          </p>
        )}
        {c.phone && (
          <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Phone className="w-3 h-3 shrink-0 opacity-50" />
            {c.phone}
          </p>
        )}
        {!c.email && !c.phone && <span className="text-muted-foreground/30 text-[12px]">—</span>}
      </div>
    ),
  },
  {
    header: "Balance",
    accessorKey: "currentBalance",
    sortable: true,
    className: "text-right",
    width: "130px",
    cell: (c) => (
      <span className={`text-[13px] font-medium tabular-nums ${
        c.currentBalance > 0 ? "text-destructive" :
        c.currentBalance < 0 ? "text-emerald-600" :
        "text-muted-foreground/50"
      }`}>
        {c.currentBalance.toLocaleString("fr-MA", { minimumFractionDigits: 2 })} MAD
      </span>
    ),
  },
  {
    header: "Status",
    accessorKey: "status",
    width: "90px",
    cell: (c) => <StatusDot status={c.status} />,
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
  const headers = ["Code", "Company", "First Name", "Last Name", "Type", "Entity", "ICE", "Email", "Phone", "City", "Balance", "Status"];
  const rows = contacts.map((c) => [
    c.code, c.companyName || "", c.firstName || "", c.lastName || "",
    c.type, c.entityType, c.ice || "", c.email || "", c.phone || "",
    c.city || "", c.currentBalance.toFixed(2), c.status,
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `contacts-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Contacts() {
  const [filters, setFilter, clearFilters] = usePersistentFilters("contacts", { search: "", type: "all", city: "" });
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
  const deleteMutation = useDeleteContact();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const filteredContacts = useMemo(() => {
    if (!filters.city) return contacts;
    return contacts.filter((c) => c.city?.toLowerCase().includes(filters.city.toLowerCase()));
  }, [contacts, filters.city]);

  const cities = useMemo(() => {
    const s = new Set(contacts.map((c) => c.city).filter(Boolean));
    return Array.from(s).sort() as string[];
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
      else if (deleteTarget) setDeleteTarget(null);
      else if (previewContact) setPreviewContact(null);
    },
  });

  const handleRowAction = (action: RowAction, item: Contact) => {
    if (action === "edit") { setEditingContact(item); setFormOpen(true); }
    if (action === "delete") setDeleteTarget(item);
    if (action === "duplicate") toast({ title: "Contact duplicated", description: `${item.name} has been duplicated.` });
    if (action === "archive") toast({ title: "Contact archived", description: `${item.name} has been archived.` });
    if (action === "print") window.print();
    if (action === "confirm") toast({ title: "Contact confirmed", description: `${item.name} has been confirmed.` });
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
        onError: () => toast({ variant: "destructive", title: "Error", description: "Could not delete contact." }),
      }
    );
  };

  const handleBatchDelete = () => {
    selected.forEach((id) => {
      deleteMutation.mutate(
        { id: id as any },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/contacts"] }) }
      );
    });
    toast({ title: `${selected.size} contacts deleted` });
    setSelected(new Set());
  };

  const handleExportCsv = () => {
    const toExport = selected.size > 0 ? filteredContacts.filter((c) => selected.has(c.id)) : filteredContacts;
    exportToCsv(toExport);
  };

  const activeFilters = useMemo(() => {
    const chips = [];
    if (filters.type && filters.type !== "all") {
      chips.push({
        key: "type",
        label: filters.type === "customer" ? "Customers" : "Suppliers",
        onRemove: () => setFilter("type", "all"),
      });
    }
    if (filters.city) {
      chips.push({
        key: "city",
        label: filters.city,
        onRemove: () => setFilter("city", ""),
      });
    }
    return chips;
  }, [filters.type, filters.city]);

  const handleClearAllFilters = () => {
    setFilter("type", "all");
    setFilter("city", "");
  };

  const filterSlot = (
    <div className="flex items-center gap-1.5">
      <Select value={filters.type} onValueChange={(v) => setFilter("type", v)}>
        <SelectTrigger className="h-7 text-[12px] bg-transparent border-border/60 rounded gap-1 px-2 min-w-[110px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All contacts</SelectItem>
          <SelectItem value="customer">Customers</SelectItem>
          <SelectItem value="supplier">Suppliers</SelectItem>
        </SelectContent>
      </Select>

      {cities.length > 0 && (
        <Select value={filters.city || "__all__"} onValueChange={(v) => setFilter("city", v === "__all__" ? "" : v)}>
          <SelectTrigger className="h-7 text-[12px] bg-transparent border-border/60 rounded gap-1 px-2 min-w-[110px]">
            <SelectValue placeholder="All cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All cities</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );

  const extraActions = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 text-[12px] px-2 gap-1 border-border/70">
          <FileDown className="w-3.5 h-3.5" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="text-[13px]">
        <DropdownMenuItem className="h-8" onClick={handleExportCsv}>
          <Download className="w-3.5 h-3.5 mr-2 text-muted-foreground" /> Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem className="h-8" onClick={() => window.print()}>
          <Printer className="w-3.5 h-3.5 mr-2 text-muted-foreground" /> Print
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <PageShell
        onAdd={openNewForm}
        moduleKey="contacts"
        title="Directory"
        subtitle="Customers, suppliers, and business partners"
        breadcrumbs={[{ label: "Contacts" }]}
        searchPlaceholder="Search by name, ICE, email..."
        searchValue={filters.search}
        onSearchChange={(v) => setFilter("search", v)}
        filterSlot={filterSlot}
        activeFilters={activeFilters}
        onClearAllFilters={handleClearAllFilters}
        extraActions={extraActions}
        data={filteredContacts}
        loading={isLoading}
        columns={contactColumns}
        onRowAction={handleRowAction}
        onRowClick={setPreviewContact}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        enabledViews={["list", "grid", "kanban"]}
        lanes={lanes}
        renderCard={(c) => (
          <ContactCard
            contact={c}
            onPreview={setPreviewContact}
            onEdit={(ct) => { setEditingContact(ct); setFormOpen(true); }}
            onDelete={setDeleteTarget}
          />
        )}
        actions={
          <Button onClick={openNewForm} size="sm" className="h-8 text-[13px] gap-1.5">
            <Plus className="w-3.5 h-3.5" /> New Contact
          </Button>
        }
        emptyIcon={Building2}
        emptyTitle="No contacts found"
        emptyDescription="Create your first customer or supplier."
        emptyCta={
          <Button onClick={openNewForm} size="sm" className="gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Contact
          </Button>
        }
      />

      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-foreground text-background px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-3 z-50 border border-white/10"
          >
            <span className="text-[13px] font-medium">{selected.size} selected</span>
            <div className="w-px h-4 bg-white/20" />
            <Button size="sm" variant="secondary" className="h-7 text-[12px] rounded-full" onClick={handleExportCsv}>
              <Download className="w-3 h-3 mr-1" /> Export
            </Button>
            <Button size="sm" variant="destructive" className="h-7 text-[12px] rounded-full" onClick={handleBatchDelete}>
              <Trash2 className="w-3 h-3 mr-1" /> Delete
            </Button>
            <button onClick={() => setSelected(new Set())} className="text-white/50 hover:text-white ml-1">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickPreviewPanel
        contact={previewContact}
        onClose={() => setPreviewContact(null)}
        onEdit={(c) => { setEditingContact(c); setFormOpen(true); setPreviewContact(null); }}
      />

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

function StatusDot({ status }: { status: string }) {
  const map: Record<string, { dot: string; label: string; bg: string; text: string }> = {
    active:   { dot: "bg-emerald-500", label: "Active",   bg: "bg-emerald-50",  text: "text-emerald-700" },
    inactive: { dot: "bg-slate-400",   label: "Inactive", bg: "bg-slate-100",   text: "text-slate-600" },
    blocked:  { dot: "bg-red-500",     label: "Blocked",  bg: "bg-red-50",      text: "text-red-700" },
  };
  const s = map[status] || map["inactive"];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium px-1.5 py-0.5 rounded ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} shrink-0`} />
      {s.label}
    </span>
  );
}

function ContactCard({ contact, onPreview, onEdit, onDelete }: {
  contact: Contact;
  onPreview: (c: Contact) => void;
  onEdit: (c: Contact) => void;
  onDelete: (c: Contact) => void;
}) {
  return (
    <div
      className="p-4 rounded-lg border border-border bg-card hover:border-border/80 hover:shadow-sm transition-all cursor-pointer"
      onClick={() => onPreview(contact)}
    >
      <div className="flex items-start justify-between mb-3">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-primary/8 text-primary text-[11px] font-semibold">
            {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || "C")}
          </AvatarFallback>
        </Avatar>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal className="w-3.5 h-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="text-[13px]">
            <DropdownMenuItem className="h-8" onClick={(e) => { e.stopPropagation(); onEdit(contact); }}>Edit</DropdownMenuItem>
            <DropdownMenuItem className="h-8 text-destructive" onClick={(e) => { e.stopPropagation(); onDelete(contact); }}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="text-[13px] font-semibold text-foreground truncate">
        {contact.companyName || `${contact.firstName} ${contact.lastName}`}
      </p>
      <p className="text-[11px] text-muted-foreground/60 font-mono">{contact.code}</p>
      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-[12px] text-muted-foreground capitalize">{contact.type}</span>
        <StatusDot status={contact.status} />
      </div>
      {contact.city && (
        <p className="text-[12px] text-muted-foreground/60 mt-1.5">{contact.city}</p>
      )}
    </div>
  );
}

function QuickPreviewPanel({ contact, onClose, onEdit }: {
  contact: Contact | null;
  onClose: () => void;
  onEdit: (c: Contact) => void;
}) {
  return (
    <AnimatePresence>
      {contact && (
        <motion.div
          key="preview"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 right-0 w-80 h-full bg-background border-l border-border shadow-2xl z-50 flex flex-col"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
            <h3 className="text-[14px] font-semibold">Contact Details</h3>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || "C")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[14px] font-semibold">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[12px] text-muted-foreground font-mono">{contact.code}</span>
                    <StatusDot status={contact.status} />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-4 space-y-1">
              {[
                { label: "Type", value: contact.type, capitalize: true },
                { label: "Entity", value: contact.entityType, capitalize: true },
                { label: "ICE", value: contact.ice, mono: true },
                { label: "Email", value: contact.email },
                { label: "Phone", value: contact.phone },
                { label: "City", value: contact.city },
                { label: "Address", value: contact.address },
              ].map(({ label, value, capitalize, mono }) => (
                <div key={label} className="flex items-start justify-between py-2 border-b border-border/40 gap-4">
                  <span className="text-[12px] text-muted-foreground shrink-0 w-20">{label}</span>
                  <span className={`text-[13px] text-right ${capitalize ? "capitalize" : ""} ${mono ? "font-mono text-[12px]" : ""} ${!value ? "text-muted-foreground/30" : ""}`}>
                    {value || "—"}
                  </span>
                </div>
              ))}
              <div className="flex items-start justify-between py-2 border-b border-border/40 gap-4">
                <span className="text-[12px] text-muted-foreground shrink-0 w-20">Balance</span>
                <span className={`text-[13px] font-medium tabular-nums ${contact.currentBalance > 0 ? "text-destructive" : contact.currentBalance < 0 ? "text-emerald-600" : "text-muted-foreground/40"}`}>
                  {contact.currentBalance.toLocaleString("fr-MA", { minimumFractionDigits: 2 })} MAD
                </span>
              </div>
              {contact.createdAt && (
                <div className="flex items-start justify-between py-2 gap-4">
                  <span className="text-[12px] text-muted-foreground shrink-0 w-20">Created</span>
                  <span className="text-[13px]">{format(new Date(contact.createdAt), "dd MMM yyyy")}</span>
                </div>
              )}
            </div>
          </div>

          <div className="px-5 py-4 border-t border-border shrink-0">
            <Button size="sm" className="w-full h-8 text-[13px]" onClick={() => onEdit(contact)}>
              Edit Contact
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ContactFormSheet({ open, onOpenChange, editingContact }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingContact: Contact | null;
}) {
  const createMutation = useCreateContact();
  const updateMutation = useUpdateContact();
  const { data: citiesResponse } = useListCities();
  const allCities = (citiesResponse?.data || []) as any[];
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [cityValue, setCityValue] = useState(editingContact?.city || "");

  React.useEffect(() => {
    setCityValue(editingContact?.city || "");
  }, [editingContact]);

  const cityOptions = useMemo(() =>
    allCities
      .filter((c: any) => c.isActive)
      .map((c: any) => ({
        value: c.name,
        label: c.name,
        sublabel: c.region || undefined,
      })),
    [allCities]
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: any = {
      type: fd.get("type"),
      entityType: fd.get("entityType"),
      companyName: fd.get("companyName"),
      firstName: fd.get("firstName"),
      lastName: fd.get("lastName"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      ice: fd.get("ice"),
      city: cityValue || null,
      address: fd.get("address"),
      vatSubject: true,
    };

    if (editingContact) {
      updateMutation.mutate({ id: editingContact.id, data }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/contacts"] }); onOpenChange(false); toast({ title: "Contact updated" }); },
        onError: () => toast({ variant: "destructive", title: "Update failed" }),
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/contacts"] }); onOpenChange(false); toast({ title: "Contact created" }); },
        onError: () => toast({ variant: "destructive", title: "Creation failed" }),
      });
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[12px]">Type</Label>
          <Select name="type" defaultValue={editingContact?.type || "customer"}>
            <SelectTrigger className="h-8 text-[13px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="supplier">Supplier</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[12px]">Entity</Label>
          <Select name="entityType" defaultValue={editingContact?.entityType || "company"}>
            <SelectTrigger className="h-8 text-[13px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-[12px]" htmlFor="companyName">Company / Full Name *</Label>
        <Input id="companyName" name="companyName" required className="h-8 text-[13px]" defaultValue={editingContact?.companyName || ""} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[12px]" htmlFor="firstName">First Name</Label>
          <Input id="firstName" name="firstName" className="h-8 text-[13px]" defaultValue={editingContact?.firstName || ""} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[12px]" htmlFor="lastName">Last Name</Label>
          <Input id="lastName" name="lastName" className="h-8 text-[13px]" defaultValue={editingContact?.lastName || ""} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[12px]" htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" className="h-8 text-[13px]" defaultValue={editingContact?.email || ""} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[12px]" htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" className="h-8 text-[13px]" defaultValue={editingContact?.phone || ""} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-[12px]" htmlFor="ice">ICE (Identifiant Commun de l'Entreprise)</Label>
        <Input id="ice" name="ice" className="h-8 text-[13px] font-mono" defaultValue={editingContact?.ice || ""} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-[12px]">City</Label>
          <Combobox
            options={cityOptions}
            value={cityValue}
            onValueChange={setCityValue}
            placeholder="Select city..."
            searchPlaceholder="Search cities..."
            emptyMessage="No cities found."
            allowClear
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[12px]" htmlFor="address">Address</Label>
          <Input id="address" name="address" className="h-8 text-[13px]" defaultValue={editingContact?.address || ""} />
        </div>
      </div>
    </FormSheet>
  );
}
