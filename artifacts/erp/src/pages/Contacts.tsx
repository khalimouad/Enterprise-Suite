import React, { useState } from "react";
import { useListContacts, useCreateContact, useDeleteContact } from "@workspace/api-client-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Search, Plus, MoreHorizontal, Edit, Trash2, Mail, Phone, Building2, User, 
  LayoutList, LayoutGrid, Kanban, Filter
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type ViewMode = 'list' | 'grid' | 'kanban';

export default function Contacts() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"all"|"customer"|"supplier">("all");
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  
  const { data: response, isLoading } = useListContacts({ search, type });
  const contacts = response?.data || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Directory</h1>
          <p className="text-slate-500 mt-1">Manage customers, suppliers, and partners.</p>
        </div>
        <ContactFormSheet />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col flex-1 min-h-0">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-3 flex-1 min-w-[300px]">
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Search by name, ICE, or email..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-white"
              />
            </div>
            <Select value={type} onValueChange={(v: any) => setType(v)}>
              <SelectTrigger className="w-[140px] bg-white">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Contacts</SelectItem>
                <SelectItem value="customer">Customers Only</SelectItem>
                <SelectItem value="supplier">Suppliers Only</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" className="bg-white" title="More Filters">
              <Filter className="w-4 h-4 text-slate-500" />
            </Button>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200/60">
            <Button 
              variant="ghost" 
              size="sm" 
              className={`px-3 py-1 h-8 rounded-md ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-900'}`}
              onClick={() => setViewMode('list')}
            >
              <LayoutList className="w-4 h-4 mr-2" /> List
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className={`px-3 py-1 h-8 rounded-md ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-900'}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="w-4 h-4 mr-2" /> Cards
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className={`px-3 py-1 h-8 rounded-md ${viewMode === 'kanban' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-900'}`}
              onClick={() => setViewMode('kanban')}
            >
              <Kanban className="w-4 h-4 mr-2" /> Kanban
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-slate-50/30 relative">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center text-slate-500">Loading contacts...</div>
          ) : contacts.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
              <Building2 className="w-12 h-12 mb-4 text-slate-300" />
              <p className="text-lg font-medium text-slate-700">No contacts found</p>
              <p className="text-sm">Try adjusting your search or add a new contact.</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={viewMode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {viewMode === 'list' && <ContactsListView contacts={contacts} />}
                {viewMode === 'grid' && <ContactsGridView contacts={contacts} />}
                {viewMode === 'kanban' && <ContactsKanbanView contacts={contacts} />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// VIEWS
// ==========================================

function ContactsListView({ contacts }: { contacts: any[] }) {
  return (
    <Table>
      <TableHeader className="bg-white sticky top-0 shadow-sm z-10">
        <TableRow>
          <TableHead className="w-[300px]">Name / Company</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Contact Info</TableHead>
          <TableHead>Balance</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {contacts.map((contact) => (
          <TableRow key={contact.id} className="group bg-white hover:bg-slate-50">
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border border-slate-200">
                  <AvatarFallback className="bg-blue-50 text-blue-700 font-medium text-xs">
                    {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || 'C')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-slate-900">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</p>
                  <p className="text-xs text-slate-500 font-mono">{contact.code}</p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700 capitalize flex items-center gap-1.5">
                  {contact.entityType === 'company' ? <Building2 className="w-3 h-3 text-slate-400" /> : <User className="w-3 h-3 text-slate-400" />}
                  {contact.type}
                </span>
                {contact.ice && <span className="text-xs text-slate-500 border border-slate-200 px-1.5 rounded bg-slate-50 w-fit">ICE: {contact.ice}</span>}
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                {contact.email && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 truncate max-w-[200px]" title={contact.email}>
                    <Mail className="w-3 h-3 shrink-0" /> {contact.email}
                  </div>
                )}
                {contact.phone && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Phone className="w-3 h-3 shrink-0" /> {contact.phone}
                  </div>
                )}
              </div>
            </TableCell>
            <TableCell>
              <span className={`text-sm font-semibold ${contact.currentBalance > 0 ? 'text-red-600' : contact.currentBalance < 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                {contact.currentBalance.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
              </span>
            </TableCell>
            <TableCell>
              <StatusBadge status={contact.status} />
            </TableCell>
            <TableCell className="text-right">
              <ContactActions contact={contact} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ContactsGridView({ contacts }: { contacts: any[] }) {
  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {contacts.map(contact => (
        <div key={contact.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col group">
          <div className="flex justify-between items-start mb-4">
            <Avatar className="h-12 w-12 border border-slate-200 shadow-sm">
              <AvatarFallback className="bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-700 font-bold">
                {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || 'C')}
              </AvatarFallback>
            </Avatar>
            <ContactActions contact={contact} />
          </div>
          
          <div className="mb-4 flex-1">
            <h3 className="font-bold text-slate-900 text-lg leading-tight truncate" title={contact.companyName || `${contact.firstName} ${contact.lastName}`}>
              {contact.companyName || `${contact.firstName} ${contact.lastName}`}
            </h3>
            <p className="text-xs text-slate-500 mt-1 capitalize font-medium tracking-wide">
              {contact.type} • {contact.entityType}
            </p>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="truncate">{contact.email || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{contact.phone || '-'}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
            <StatusBadge status={contact.status} />
            <span className="text-xs font-semibold text-slate-700 bg-slate-50 px-2 py-1 rounded-md border border-slate-200">
              {contact.code}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ContactsKanbanView({ contacts }: { contacts: any[] }) {
  const columns = [
    { id: 'active', title: 'Active', color: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
    { id: 'inactive', title: 'Inactive', color: 'bg-slate-100 border-slate-200 text-slate-800' },
    { id: 'blocked', title: 'Blocked', color: 'bg-red-50 border-red-200 text-red-800' }
  ];

  return (
    <div className="p-6 h-full flex gap-6 overflow-x-auto">
      {columns.map(col => {
        const columnContacts = contacts.filter(c => c.status === col.id);
        
        return (
          <div key={col.id} className="flex-shrink-0 w-80 flex flex-col bg-slate-100/50 rounded-2xl border border-slate-200">
            <div className={`px-4 py-3 border-b rounded-t-2xl font-semibold flex justify-between items-center ${col.color}`}>
              {col.title}
              <Badge className="bg-white/50 text-inherit hover:bg-white/50">{columnContacts.length}</Badge>
            </div>
            <div className="p-3 flex-1 overflow-y-auto space-y-3">
              {columnContacts.map(contact => (
                <div key={contact.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow hover:border-primary/30 transition-all cursor-pointer group">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-slate-900 text-sm">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</h4>
                    <ContactActions contact={contact} />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3 font-mono">
                    {contact.code}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <Badge variant="secondary" className="text-[10px] uppercase tracking-wider bg-slate-100 text-slate-600">
                      {contact.type}
                    </Badge>
                    <span className={`text-xs font-semibold ${contact.currentBalance > 0 ? 'text-red-600' : 'text-slate-600'}`}>
                      {contact.currentBalance.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
                    </span>
                  </div>
                </div>
              ))}
              {columnContacts.length === 0 && (
                <div className="h-24 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
                  Drag & Drop empty state
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// HELPERS
// ==========================================

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>Active</Badge>;
  if (status === 'inactive') return <Badge className="bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5"></span>Inactive</Badge>;
  return <Badge className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>Blocked</Badge>;
}

function ContactActions({ contact }: { contact: any }) {
  const deleteMutation = useDeleteContact();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm(`Delete contact ${contact.companyName || contact.firstName}?`)) {
      deleteMutation.mutate({ id: contact.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
          toast({ title: "Contact deleted" });
        }
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900 bg-white/50">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem className="cursor-pointer font-medium">
          <LayoutList className="w-4 h-4 mr-2 text-slate-500" /> View Details
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer font-medium">
          <Edit className="w-4 h-4 mr-2 text-slate-500" /> Edit Contact
        </DropdownMenuItem>
        <DropdownMenuItem className="text-destructive cursor-pointer font-medium focus:bg-red-50 focus:text-red-700" onClick={handleDelete}>
          <Trash2 className="w-4 h-4 mr-2" /> Delete Contact
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ContactFormSheet() {
  const [open, setOpen] = useState(false);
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
      vatSubject: true
    };

    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
        setOpen(false);
        toast({ title: "Success", description: "Contact created successfully." });
      }
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-transform">
          <Plus className="w-4 h-4 mr-2" /> New Contact
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md bg-white border-l border-slate-200 overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="font-display text-2xl">New Contact</SheetTitle>
          <SheetDescription>Create a new customer or supplier record.</SheetDescription>
        </SheetHeader>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select name="type" defaultValue="customer">
                <SelectTrigger className="bg-slate-50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="supplier">Supplier</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Entity</Label>
              <Select name="entityType" defaultValue="company">
                <SelectTrigger className="bg-slate-50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">Company</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name / Full Name</Label>
            <Input id="companyName" name="companyName" required className="bg-slate-50" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" className="bg-slate-50" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" className="bg-slate-50" />
          </div>

          <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving..." : "Save Contact"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
