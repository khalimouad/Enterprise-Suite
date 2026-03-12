import React, { useState } from "react";
import { PageShell } from "@/components/shared/PageShell";
import { FormSheet } from "@/components/shared/FormSheet";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Plus, Mail, Phone, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ListColumn, KanbanLane, ViewMode } from "@/components/shared";

interface MockContact {
  id: number;
  name: string;
  email: string;
  phone: string;
  type: "customer" | "supplier";
  status: "active" | "inactive" | "blocked";
  balance: number;
  code: string;
}

const mockData: MockContact[] = [
  { id: 1, name: "Acme Corp", email: "info@acme.com", phone: "+212 5 22 123456", type: "customer", status: "active", balance: 15000, code: "CLI-001" },
  { id: 2, name: "Atlas Industries", email: "contact@atlas.ma", phone: "+212 5 37 654321", type: "supplier", status: "active", balance: -8500, code: "FOU-002" },
  { id: 3, name: "Zenith Trading", email: "hello@zenith.com", phone: "+212 6 61 112233", type: "customer", status: "inactive", balance: 0, code: "CLI-003" },
  { id: 4, name: "OceanView Ltd", email: "sales@oceanview.ma", phone: "+212 5 28 445566", type: "customer", status: "active", balance: 42000, code: "CLI-004" },
  { id: 5, name: "Sahara Logistics", email: "ops@sahara-log.com", phone: "+212 5 22 778899", type: "supplier", status: "blocked", balance: -12000, code: "FOU-005" },
  { id: 6, name: "MedTech Solutions", email: "info@medtech.ma", phone: "+212 5 37 334455", type: "customer", status: "active", balance: 7800, code: "CLI-006" },
  { id: 7, name: "Casablanca Imports", email: "buy@casaimports.ma", phone: "+212 5 22 998877", type: "supplier", status: "active", balance: -3200, code: "FOU-007" },
  { id: 8, name: "Tangier Exports", email: "exports@tangier.co", phone: "+212 5 39 112244", type: "customer", status: "active", balance: 28500, code: "CLI-008" },
];

const columns: ListColumn<MockContact>[] = [
  {
    header: "Name",
    accessorKey: "name",
    sortable: true,
    cell: (item) => (
      <div className="flex items-center gap-3">
        <Avatar className="h-9 w-9 border border-border">
          <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
            {item.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-foreground">{item.name}</p>
          <p className="text-xs text-muted-foreground font-mono">{item.code}</p>
        </div>
      </div>
    ),
  },
  {
    header: "Type",
    accessorKey: "type",
    sortable: true,
    cell: (item) => (
      <Badge variant="secondary" className="capitalize">{item.type}</Badge>
    ),
  },
  {
    header: "Contact",
    cell: (item) => (
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Mail className="w-3 h-3" /> {item.email}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="w-3 h-3" /> {item.phone}
        </div>
      </div>
    ),
  },
  {
    header: "Balance",
    accessorKey: "balance",
    sortable: true,
    cell: (item) => (
      <span className={`text-sm font-semibold ${item.balance > 0 ? "text-red-600" : item.balance < 0 ? "text-emerald-600" : "text-muted-foreground"}`}>
        {item.balance.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
      </span>
    ),
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (item) => {
      const colors: Record<string, string> = {
        active: "bg-emerald-50 text-emerald-700 border-emerald-200",
        inactive: "bg-slate-100 text-slate-600 border-slate-200",
        blocked: "bg-red-50 text-red-700 border-red-200",
      };
      const dotColors: Record<string, string> = {
        active: "bg-emerald-500",
        inactive: "bg-slate-400",
        blocked: "bg-red-500",
      };
      return (
        <Badge className={`${colors[item.status]} border font-medium`}>
          <span className={`w-1.5 h-1.5 rounded-full ${dotColors[item.status]} mr-1.5`} />
          <span className="capitalize">{item.status}</span>
        </Badge>
      );
    },
  },
];

function buildLanes(data: MockContact[]): KanbanLane<MockContact>[] {
  return [
    { id: "active", label: "Active", color: "bg-emerald-50 border-emerald-200 text-emerald-800", items: data.filter((d) => d.status === "active") },
    { id: "inactive", label: "Inactive", color: "bg-slate-100 border-slate-200 text-slate-800", items: data.filter((d) => d.status === "inactive") },
    { id: "blocked", label: "Blocked", color: "bg-red-50 border-red-200 text-red-800", items: data.filter((d) => d.status === "blocked") },
  ];
}

function KanbanCard({ item }: { item: MockContact }) {
  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-sm hover:shadow hover:border-primary/30 transition-all cursor-pointer">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-foreground text-sm">{item.name}</h4>
      </div>
      <p className="text-xs text-muted-foreground font-mono mb-3">{item.code}</p>
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">{item.type}</Badge>
        <span className={`text-xs font-semibold ${item.balance > 0 ? "text-red-600" : "text-muted-foreground"}`}>
          {item.balance.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
        </span>
      </div>
    </div>
  );
}

function GridCard({ item }: { item: MockContact }) {
  return (
    <div className="bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <Avatar className="h-12 w-12 border border-border shadow-sm">
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {item.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <h3 className="font-bold text-foreground text-lg leading-tight truncate">{item.name}</h3>
      <p className="text-xs text-muted-foreground mt-1 capitalize font-medium tracking-wide">{item.type} &bull; {item.code}</p>
      <div className="space-y-2 mt-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="w-4 h-4" /><span className="truncate">{item.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="w-4 h-4" /><span>{item.phone}</span>
        </div>
      </div>
      <div className="pt-4 border-t border-border/50 flex items-center justify-between mt-auto">
        <Badge variant="secondary" className="capitalize">{item.status}</Badge>
        <span className={`text-xs font-semibold ${item.balance > 0 ? "text-red-600" : "text-muted-foreground"}`}>
          {item.balance.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
        </span>
      </div>
    </div>
  );
}

export default function DevTemplate() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [data, setData] = useState(mockData);

  const filteredData = showEmpty
    ? []
    : data.filter((d) => {
        const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.email.toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter === "all" || d.type === typeFilter;
        return matchesSearch && matchesType;
      });

  const handleKanbanDragEnd = (itemId: string | number, _fromLane: string, toLane: string) => {
    setData((prev) =>
      prev.map((d) => (d.id === itemId ? { ...d, status: toLane as MockContact["status"] } : d))
    );
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center gap-2 flex-wrap shrink-0">
        <Button size="sm" variant={loading ? "default" : "outline"} onClick={() => setLoading(!loading)}>
          {loading ? "Stop Loading" : "Simulate Loading"}
        </Button>
        <Button size="sm" variant={showEmpty ? "default" : "outline"} onClick={() => setShowEmpty(!showEmpty)}>
          {showEmpty ? "Show Data" : "Show Empty State"}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setFormOpen(true)}>Open FormSheet</Button>
        <Button size="sm" variant="outline" onClick={() => setConfirmOpen(true)}>Open ConfirmDialog</Button>
      </div>

      <div className="flex-1 min-h-0">
        <PageShell
          moduleKey="dev-template"
          title="Template Demo"
          subtitle="Showcasing all shared components"
          breadcrumbs={[
            { label: "Settings", href: "/settings" },
            { label: "Template Demo" },
          ]}
          icon={Users}
          actions={
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> New Record
            </Button>
          }
          searchPlaceholder="Search contacts..."
          searchValue={search}
          onSearchChange={setSearch}
          filterSlot={
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px] bg-background">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="supplier">Supplier</SelectItem>
              </SelectContent>
            </Select>
          }
          data={filteredData}
          loading={loading}
          columns={columns}
          onRowAction={(action, item) => {
            if (action === "delete") setConfirmOpen(true);
            if (action === "edit") setFormOpen(true);
          }}
          selectable
          renderCard={(item) => <GridCard item={item} />}
          lanes={buildLanes(filteredData)}
          onKanbanDragEnd={handleKanbanDragEnd}
          emptyIcon={Users}
          emptyTitle="No contacts found"
          emptyDescription="Try adjusting your search filters or create a new contact."
          emptyCta={
            <Button>
              <Plus className="w-4 h-4 mr-2" /> Add Contact
            </Button>
          }
        />
      </div>

      <FormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        title="New Contact"
        description="Create a new contact record."
        onSubmit={(e) => {
          e.preventDefault();
          setFormOpen(false);
        }}
        wide
      >
        <div className="space-y-2">
          <Label>Company Name</Label>
          <Input placeholder="Acme Corp" />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" placeholder="info@acme.com" />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input placeholder="+212 5 22 123456" />
        </div>
        <div className="space-y-2">
          <Label>Type</Label>
          <Select defaultValue="customer">
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="supplier">Supplier</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </FormSheet>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete Contact?"
        description="This will permanently remove this contact and all associated records. This action cannot be undone."
        onConfirm={() => setConfirmOpen(false)}
      />
    </div>
  );
}
