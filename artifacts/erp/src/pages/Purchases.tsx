import React, { useState, useMemo } from "react";
import { useListPurchaseOrders, useCreatePurchaseOrder, useDeletePurchaseOrder, useUpdatePurchaseOrderStatus, useListContacts, useListProducts, useListTaxes } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, LineItemDrawer, MobileLineItemCard, type ListColumn, type RowAction, type LineItemData } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ShoppingCart, MoreHorizontal, Plus, Trash2, Eye } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useIsMobile } from "@/hooks/use-mobile";

interface PurchaseOrderItem {
  id: number;
  number: string;
  date: string;
  expectedDeliveryDate?: string | null;
  supplierId: number;
  supplierName?: string | null;
  status: string;
  totalHT: number;
  totalTax: number;
  totalTTC: number;
}

const statusColors: Record<string, string> = {
  draft: "bg-blue-50 text-blue-700 border-blue-200",
  sent: "bg-amber-50 text-amber-700 border-amber-200",
  received: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function StatusBadge({ status }: { status: string }) {
  const dotColor = status === "draft" ? "bg-blue-500" : status === "sent" ? "bg-amber-500" : status === "received" ? "bg-green-500" : "bg-red-500";
  return (
    <Badge className={`${statusColors[status] || "bg-muted"} border capitalize font-medium`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dotColor}`} />
      {status}
    </Badge>
  );
}

const purchaseColumns: ListColumn<PurchaseOrderItem>[] = [
  {
    header: "PO #",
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
    header: "Supplier",
    accessorKey: "supplierName",
    cell: (o) => <span className="font-medium">{o.supplierName || "-"}</span>,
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

export default function Purchases() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PurchaseOrderItem | null>(null);
  const [, navigate] = useLocation();

  const { data: response, isLoading } = useListPurchaseOrders({ search, status: statusFilter === "all" ? undefined : statusFilter as any });
  const orders = (response?.data || []) as PurchaseOrderItem[];
  const deleteMutation = useDeletePurchaseOrder();
  const statusMutation = useUpdatePurchaseOrderStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRowAction = (action: RowAction, item: PurchaseOrderItem) => {
    if (action === "delete") setDeleteTarget(item);
    if (action === "edit") navigate(`/purchases/${item.id}`);
    if (action === "duplicate") toast({ title: "Order duplicated", description: `${item.reference} has been duplicated.` });
    if (action === "archive") toast({ title: "Order archived", description: `${item.reference} has been archived.` });
    if (action === "print") window.print();
    if (action === "confirm") toast({ title: "Order confirmed", description: `${item.reference} has been confirmed.` });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] });
          toast({ title: "Purchase order deleted" });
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
          queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] });
          toast({ title: `Status updated to ${status}` });
        },
      }
    );
  };

  return (
    <>
      <PageShell
        onAdd={() => setFormOpen(true)}
        moduleKey="purchases"
        title="Purchase Orders"
        subtitle="Manage supplier purchase orders."
        icon={ShoppingCart}
        breadcrumbs={[{ label: "Purchases" }]}
        searchPlaceholder="Search by PO number..."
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
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="received">Received</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        }
        actions={
          <Button className="shadow-lg shadow-primary/20" onClick={() => setFormOpen(true)}>
            + New Purchase Order
          </Button>
        }
        data={orders}
        loading={isLoading}
        columns={purchaseColumns}
        onRowAction={handleRowAction}
        selectable
        renderCard={(o) => (
          <PurchaseOrderCard
            order={o}
            onView={() => navigate(`/purchases/${o.id}`)}
            onDelete={() => setDeleteTarget(o)}
            onStatusChange={(s) => changeStatus(o.id, s)}
          />
        )}
        emptyIcon={ShoppingCart}
        emptyTitle="No purchase orders"
        emptyDescription="Create your first purchase order."
        enabledViews={["list", "grid"]}
      />

      <PurchaseOrderFormSheet open={formOpen} onOpenChange={setFormOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Purchase Order"
        description={`Are you sure you want to delete ${deleteTarget?.number}?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </>
  );
}

function PurchaseOrderCard({ order: o, onView, onDelete, onStatusChange }: { order: PurchaseOrderItem; onView: () => void; onDelete: () => void; onStatusChange: (s: string) => void }) {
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
              {o.status === "draft" && <DropdownMenuItem onClick={() => onStatusChange("sent")}>Mark Sent</DropdownMenuItem>}
              {o.status === "sent" && <DropdownMenuItem onClick={() => onStatusChange("received")}>Mark Received</DropdownMenuItem>}
              {o.status !== "cancelled" && <DropdownMenuItem onClick={() => onStatusChange("cancelled")}>Cancel</DropdownMenuItem>}
              <DropdownMenuItem className="text-destructive" onClick={onDelete}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <p className="text-sm font-medium mb-1">{o.supplierName || "Unknown Supplier"}</p>
      <p className="text-xs text-muted-foreground mb-4">{new Date(o.date).toLocaleDateString("fr-FR")}</p>
      <div className="mt-auto pt-3 border-t">
        <span className="text-lg font-bold">{o.totalTTC.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>
      </div>
    </div>
  );
}

type LineItem = LineItemData;

function PurchaseOrderFormSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const isMobile = useIsMobile();
  const createMutation = useCreatePurchaseOrder();
  const { data: contactsResponse } = useListContacts({ type: "supplier" as any });
  const suppliers = (contactsResponse?.data || []) as any[];
  const { data: productsResponse } = useListProducts({});
  const allProducts = (productsResponse?.data || []) as any[];
  const { data: taxesResponse } = useListTaxes();
  const allTaxes = (taxesResponse?.data || []) as any[];
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [supplierId, setSupplierId] = useState("");
  const [lines, setLines] = useState<LineItem[]>([{ productId: "", description: "", qty: 1, unitPrice: 0, taxRate: 20 }]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLineIndex, setDrawerLineIndex] = useState<number | null>(null);
  const [drawerIsNew, setDrawerIsNew] = useState(false);

  const supplierOptions = useMemo(() =>
    suppliers.map((s: any) => ({
      value: String(s.id),
      label: s.companyName || `${s.firstName} ${s.lastName}`,
      sublabel: s.code,
    })),
    [suppliers]
  );

  const productOptions = useMemo(() =>
    allProducts.filter((p: any) => p.isActive).map((p: any) => ({
      value: String(p.id),
      label: p.name,
      sublabel: `${p.reference} — ${p.purchasePrice.toLocaleString("fr-MA")} MAD`,
    })),
    [allProducts]
  );

  const productsMap = useMemo(() => {
    const m: Record<string, any> = {};
    allProducts.forEach((p: any) => { m[String(p.id)] = p; });
    return m;
  }, [allProducts]);

  const taxesMap = useMemo(() => {
    const m: Record<number, number> = {};
    allTaxes.forEach((t: any) => { m[t.id] = t.rate; });
    return m;
  }, [allTaxes]);

  const addLine = () => {
    if (isMobile) {
      setDrawerLineIndex(null);
      setDrawerIsNew(true);
      setDrawerOpen(true);
    } else {
      setLines([...lines, { productId: "", description: "", qty: 1, unitPrice: 0, taxRate: 20 }]);
    }
  };

  const removeLine = (idx: number) => setLines(lines.filter((_, i) => i !== idx));
  const updateLine = (idx: number, field: string, value: any) => {
    const updated = [...lines];
    (updated[idx] as any)[field] = value;
    setLines(updated);
  };

  const selectProduct = (idx: number, productId: string) => {
    const updated = [...lines];
    updated[idx].productId = productId;
    const prod = productsMap[productId];
    if (prod) {
      updated[idx].description = prod.name;
      updated[idx].unitPrice = prod.purchasePrice;
      if (prod.taxId && taxesMap[prod.taxId] !== undefined) {
        updated[idx].taxRate = taxesMap[prod.taxId];
      }
    }
    setLines(updated);
  };

  const openDrawerForLine = (idx: number) => {
    setDrawerLineIndex(idx);
    setDrawerIsNew(false);
    setDrawerOpen(true);
  };

  const handleDrawerConfirm = (line: LineItemData, index: number | null) => {
    if (index !== null) {
      const updated = [...lines];
      updated[index] = line;
      setLines(updated);
    } else {
      setLines([...lines, line]);
    }
  };

  const totalHT = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const totalTax = lines.reduce((s, l) => s + l.qty * l.unitPrice * (l.taxRate / 100), 0);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supplierId) {
      toast({ variant: "destructive", title: "Please select a supplier" });
      return;
    }
    const fd = new FormData(e.currentTarget);
    const data: any = {
      date: fd.get("date") as string,
      expectedDeliveryDate: (fd.get("expectedDeliveryDate") as string) || null,
      supplierId: parseInt(supplierId),
      notes: (fd.get("notes") as string) || null,
      lines: lines.map((l) => ({
        productId: l.productId ? parseInt(l.productId) : null,
        description: l.description,
        qty: l.qty,
        unitPrice: l.unitPrice,
        taxRate: l.taxRate,
      })),
    };

    createMutation.mutate(
      { data },
      {
        onSuccess: (result: any) => {
          queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] });
          onOpenChange(false);
          toast({ title: "Purchase order created" });
          setLines([{ productId: "", description: "", qty: 1, unitPrice: 0, taxRate: 20 }]);
          setSupplierId("");
          if (result?.id) navigate(`/purchases/${result.id}`);
        },
      }
    );
  };

  return (
    <>
      <FormSheet
        open={open}
        onOpenChange={onOpenChange}
        title="New Purchase Order"
        description="Create a new purchase order with line items."
        submitLabel="Create Order"
        isSubmitting={createMutation.isPending}
        onSubmit={handleSubmit}
        wide
      >
        <div className="space-y-2">
          <Label htmlFor="supplierId">Supplier</Label>
          <Combobox
            options={supplierOptions}
            value={supplierId}
            onValueChange={setSupplierId}
            placeholder="Search and select supplier..."
            searchPlaceholder="Type to search suppliers..."
            emptyMessage="No suppliers found."
            name="supplierId"
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Order Date</Label>
            <Input id="date" name="date" type="date" required className="bg-muted/50" defaultValue={new Date().toISOString().split("T")[0]} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expectedDeliveryDate">Expected Delivery</Label>
            <Input id="expectedDeliveryDate" name="expectedDeliveryDate" type="date" className="bg-muted/50" />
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

          <div className="space-y-3">
            {lines.map((line, idx) => (
              isMobile ? (
                <MobileLineItemCard
                  key={idx}
                  line={line}
                  index={idx}
                  productsMap={productsMap}
                  onEdit={() => openDrawerForLine(idx)}
                  onRemove={() => removeLine(idx)}
                  canRemove={lines.length > 1}
                />
              ) : (
                <div key={idx} className="border rounded-lg p-3 space-y-3 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-muted-foreground">Line {idx + 1}</span>
                    {lines.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeLine(idx)}><Trash2 className="w-3 h-3" /></Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[12px]">Product</Label>
                    <Combobox
                      options={productOptions}
                      value={line.productId}
                      onValueChange={(v) => selectProduct(idx, v)}
                      placeholder="Select product..."
                      searchPlaceholder="Search products..."
                      emptyMessage="No products found."
                      allowClear
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[12px]">Description</Label>
                    <Input value={line.description} onChange={(e) => updateLine(idx, "description", e.target.value)} className="h-8 text-[13px] bg-muted/50" placeholder="Item description" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px]">Qty</Label>
                      <Input type="number" value={line.qty} onChange={(e) => updateLine(idx, "qty", parseFloat(e.target.value) || 0)} className="h-8 text-[13px] bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px]">Unit Price</Label>
                      <Input type="number" step="0.01" value={line.unitPrice} onChange={(e) => updateLine(idx, "unitPrice", parseFloat(e.target.value) || 0)} className="h-8 text-[13px] bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px]">Tax %</Label>
                      <Input type="number" value={line.taxRate} onChange={(e) => updateLine(idx, "taxRate", parseFloat(e.target.value) || 0)} className="h-8 text-[13px] bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px]">Subtotal</Label>
                      <div className="h-8 flex items-center text-[13px] font-medium px-3 bg-muted/30 rounded-md border">
                        {(line.qty * line.unitPrice).toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
                      </div>
                    </div>
                  </div>
                </div>
              )
            ))}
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

      {isMobile && (
        <LineItemDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          line={drawerLineIndex !== null ? lines[drawerLineIndex] : null}
          lineIndex={drawerLineIndex}
          isNew={drawerIsNew}
          productOptions={productOptions}
          productsMap={productsMap}
          taxesMap={taxesMap}
          priceField="purchasePrice"
          onConfirm={handleDrawerConfirm}
        />
      )}
    </>
  );
}
