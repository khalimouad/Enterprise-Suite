import React, { useState, useMemo } from "react";
import { useListSalesOrders, useCreateSalesOrder, useDeleteSalesOrder, useUpdateSalesOrderStatus, useListContacts } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { BarChart3, MoreHorizontal, Plus, Trash2, Eye } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface SalesOrderItem {
  id: number;
  number: string;
  date: string;
  dueDate?: string | null;
  customerId: number;
  customerName?: string | null;
  status: string;
  totalHT: number;
  totalTax: number;
  totalTTC: number;
}

const statusColors: Record<string, string> = {
  draft: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-green-50 text-green-700 border-green-200",
  invoiced: "bg-purple-50 text-purple-700 border-purple-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={`${statusColors[status] || "bg-muted"} border capitalize font-medium`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${status === "draft" ? "bg-blue-500" : status === "confirmed" ? "bg-green-500" : status === "invoiced" ? "bg-purple-500" : "bg-red-500"}`} />
      {status}
    </Badge>
  );
}

const salesColumns: ListColumn<SalesOrderItem>[] = [
  {
    header: "Order #",
    accessorKey: "number",
    sortable: true,
    cell: (o) => <span className="font-mono font-semibold text-sm">{o.number}</span>,
  },
  {
    header: "Date",
    accessorKey: "date",
    sortable: true,
    cell: (o) => <span className="text-sm">{new Date(o.date).toLocaleDateString("fr-FR")}</span>,
  },
  {
    header: "Customer",
    accessorKey: "customerName",
    cell: (o) => <span className="font-medium">{o.customerName || "-"}</span>,
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (o) => <StatusBadge status={o.status} />,
  },
  {
    header: "Total",
    accessorKey: "totalTTC",
    sortable: true,
    cell: (o) => <span className="font-bold">{o.totalTTC.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>,
  },
];

export default function Sales() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SalesOrderItem | null>(null);
  const [, navigate] = useLocation();

  const { data: response, isLoading } = useListSalesOrders({ search, status: statusFilter === "all" ? undefined : statusFilter as any });
  const orders = (response?.data || []) as SalesOrderItem[];
  const deleteMutation = useDeleteSalesOrder();
  const statusMutation = useUpdateSalesOrderStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRowAction = (action: "edit" | "duplicate" | "delete", item: SalesOrderItem) => {
    if (action === "delete") setDeleteTarget(item);
    if (action === "edit") navigate(`/sales/${item.id}`);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/sales-orders"] });
          toast({ title: "Sales order deleted" });
          setDeleteTarget(null);
        },
      }
    );
  };

  const changeStatus = (id: number, status: string) => {
    statusMutation.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/sales-orders"] });
          toast({ title: `Status updated to ${status}` });
        },
      }
    );
  };

  return (
    <>
      <PageShell
        moduleKey="sales"
        title="Sales Orders"
        subtitle="Track and manage customer sales orders."
        icon={BarChart3}
        breadcrumbs={[{ label: "Sales" }]}
        searchPlaceholder="Search by order number..."
        searchValue={search}
        onSearchChange={setSearch}
        filterSlot={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="invoiced">Invoiced</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        }
        actions={
          <Button className="shadow-lg shadow-primary/20" onClick={() => setFormOpen(true)}>
            + New Sales Order
          </Button>
        }
        data={orders}
        loading={isLoading}
        columns={salesColumns}
        onRowAction={handleRowAction}
        selectable
        renderCard={(o) => (
          <SalesOrderCard
            order={o}
            onView={() => navigate(`/sales/${o.id}`)}
            onDelete={() => setDeleteTarget(o)}
            onStatusChange={(s) => changeStatus(o.id, s)}
          />
        )}
        emptyIcon={BarChart3}
        emptyTitle="No sales orders"
        emptyDescription="Create your first sales order."
        enabledViews={["list", "grid"]}
      />

      <SalesOrderFormSheet open={formOpen} onOpenChange={setFormOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Sales Order"
        description={`Are you sure you want to delete ${deleteTarget?.number}?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </>
  );
}

function SalesOrderCard({ order: o, onView, onDelete, onStatusChange }: { order: SalesOrderItem; onView: () => void; onDelete: () => void; onStatusChange: (s: string) => void }) {
  return (
    <div className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full">
      <div className="flex justify-between items-start mb-3">
        <span className="font-mono font-bold text-sm">{o.number}</span>
        <div className="flex items-center gap-2">
          <StatusBadge status={o.status} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}><Eye className="w-4 h-4 mr-2" />View</DropdownMenuItem>
              {o.status === "draft" && <DropdownMenuItem onClick={() => onStatusChange("confirmed")}>Confirm</DropdownMenuItem>}
              {o.status === "confirmed" && <DropdownMenuItem onClick={() => onStatusChange("invoiced")}>Mark Invoiced</DropdownMenuItem>}
              {o.status !== "cancelled" && <DropdownMenuItem onClick={() => onStatusChange("cancelled")}>Cancel</DropdownMenuItem>}
              <DropdownMenuItem className="text-destructive" onClick={onDelete}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <p className="text-sm font-medium mb-1">{o.customerName || "Unknown Customer"}</p>
      <p className="text-xs text-muted-foreground mb-4">{new Date(o.date).toLocaleDateString("fr-FR")}</p>
      <div className="mt-auto pt-3 border-t">
        <span className="text-lg font-bold">{o.totalTTC.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>
      </div>
    </div>
  );
}

function SalesOrderFormSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const createMutation = useCreateSalesOrder();
  const { data: contactsResponse } = useListContacts({ type: "customer" as any });
  const customers = (contactsResponse?.data || []) as any[];
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState([{ productId: null as number | null, description: "", qty: 1, unitPrice: 0, taxRate: 20 }]);

  const customerOptions = useMemo(() =>
    customers.map((c: any) => ({
      value: String(c.id),
      label: c.companyName || `${c.firstName} ${c.lastName}`,
      sublabel: c.code,
    })),
    [customers]
  );

  const addLine = () => setLines([...lines, { productId: null, description: "", qty: 1, unitPrice: 0, taxRate: 20 }]);
  const removeLine = (idx: number) => setLines(lines.filter((_, i) => i !== idx));
  const updateLine = (idx: number, field: string, value: any) => {
    const updated = [...lines];
    (updated[idx] as any)[field] = value;
    setLines(updated);
  };

  const totalHT = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const totalTax = lines.reduce((s, l) => s + l.qty * l.unitPrice * (l.taxRate / 100), 0);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!customerId) {
      toast({ variant: "destructive", title: "Please select a customer" });
      return;
    }
    const fd = new FormData(e.currentTarget);
    const data: any = {
      date: fd.get("date") as string,
      dueDate: (fd.get("dueDate") as string) || null,
      customerId: parseInt(customerId),
      notes: (fd.get("notes") as string) || null,
      lines,
    };

    createMutation.mutate(
      { data },
      {
        onSuccess: (result: any) => {
          queryClient.invalidateQueries({ queryKey: ["/api/sales-orders"] });
          onOpenChange(false);
          toast({ title: "Sales order created" });
          setLines([{ productId: null, description: "", qty: 1, unitPrice: 0, taxRate: 20 }]);
          setCustomerId("");
          if (result?.id) navigate(`/sales/${result.id}`);
        },
      }
    );
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title="New Sales Order"
      description="Create a new sales order with line items."
      submitLabel="Create Order"
      isSubmitting={createMutation.isPending}
      onSubmit={handleSubmit}
      wide
    >
      <div className="space-y-2">
        <Label htmlFor="customerId">Customer</Label>
        <Combobox
          options={customerOptions}
          value={customerId}
          onValueChange={setCustomerId}
          placeholder="Search and select customer..."
          searchPlaceholder="Type to search customers..."
          emptyMessage="No customers found."
          name="customerId"
          required
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">Order Date</Label>
          <Input id="date" name="date" type="date" required className="bg-muted/50" defaultValue={new Date().toISOString().split("T")[0]} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDate">Due Date</Label>
          <Input id="dueDate" name="dueDate" type="date" className="bg-muted/50" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Input id="notes" name="notes" className="bg-muted/50" />
      </div>

      <div className="col-span-2 space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Line Items</Label>
          <Button type="button" size="sm" variant="outline" onClick={addLine}><Plus className="w-4 h-4 mr-1" />Add Line</Button>
        </div>

        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-2 font-medium">Description</th>
                <th className="text-right p-2 font-medium w-20">Qty</th>
                <th className="text-right p-2 font-medium w-28">Unit Price</th>
                <th className="text-right p-2 font-medium w-20">Tax %</th>
                <th className="text-right p-2 font-medium w-28">Subtotal</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="border-t">
                  <td className="p-2"><Input value={line.description} onChange={(e) => updateLine(idx, "description", e.target.value)} className="h-8 bg-transparent border-0 shadow-none" placeholder="Item description" /></td>
                  <td className="p-2"><Input type="number" value={line.qty} onChange={(e) => updateLine(idx, "qty", parseFloat(e.target.value) || 0)} className="h-8 bg-transparent border-0 shadow-none text-right" /></td>
                  <td className="p-2"><Input type="number" step="0.01" value={line.unitPrice} onChange={(e) => updateLine(idx, "unitPrice", parseFloat(e.target.value) || 0)} className="h-8 bg-transparent border-0 shadow-none text-right" /></td>
                  <td className="p-2"><Input type="number" value={line.taxRate} onChange={(e) => updateLine(idx, "taxRate", parseFloat(e.target.value) || 0)} className="h-8 bg-transparent border-0 shadow-none text-right" /></td>
                  <td className="p-2 text-right font-medium">{(line.qty * line.unitPrice).toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</td>
                  <td className="p-2">
                    {lines.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeLine(idx)}><Trash2 className="w-3 h-3" /></Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-64 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal HT</span><span className="font-medium">{totalHT.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="font-medium">{totalTax.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total TTC</span><span>{(totalHT + totalTax).toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span></div>
          </div>
        </div>
      </div>
    </FormSheet>
  );
}
