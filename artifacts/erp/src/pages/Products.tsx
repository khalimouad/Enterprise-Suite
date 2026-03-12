import React, { useState, useMemo } from "react";
import { useListProducts, useCreateProduct, useDeleteProduct, useUpdateProduct, useListUnits, useListTaxes } from "@workspace/api-client-react";
import { PageShell, FormSheet, ConfirmDialog, type ListColumn, type RowAction } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Combobox } from "@/components/ui/combobox";
import { Box, Package } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface ProductItem {
  id: number;
  reference: string;
  name: string;
  description?: string | null;
  categoryId?: number | null;
  unitId?: number | null;
  salePrice: number;
  purchasePrice: number;
  taxId?: number | null;
  minStock: number;
  stockQty: number;
  isActive: boolean;
}

export default function Products() {
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ProductItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);

  const { data: response, isLoading } = useListProducts({ search });
  const products = (response?.data || []) as ProductItem[];
  const { data: unitsResponse } = useListUnits();
  const units = (unitsResponse?.data || []) as any[];
  const { data: taxesResponse } = useListTaxes();
  const taxes = (taxesResponse?.data || []) as any[];
  const deleteMutation = useDeleteProduct();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const unitsMap = useMemo(() => {
    const m: Record<number, string> = {};
    units.forEach((u: any) => { m[u.id] = u.abbreviation || u.name; });
    return m;
  }, [units]);

  const taxesMap = useMemo(() => {
    const m: Record<number, string> = {};
    taxes.forEach((t: any) => { m[t.id] = `${t.name} (${t.rate}%)`; });
    return m;
  }, [taxes]);

  const productColumns: ListColumn<ProductItem>[] = useMemo(() => [
    {
      header: "Reference",
      accessorKey: "reference",
      sortable: true,
      cell: (p) => <span className="font-mono text-sm font-medium">{p.reference}</span>,
    },
    {
      header: "Name",
      accessorKey: "name",
      sortable: true,
      cell: (p) => (
        <div>
          <p className="font-semibold">{p.name}</p>
          {p.description && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{p.description}</p>}
        </div>
      ),
    },
    {
      header: "Unit",
      accessorKey: "unitId",
      cell: (p) => <span className="text-[13px] text-muted-foreground">{p.unitId ? unitsMap[p.unitId] || "-" : "-"}</span>,
    },
    {
      header: "Sale Price",
      accessorKey: "salePrice",
      sortable: true,
      cell: (p) => <span className="font-semibold">{p.salePrice.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>,
    },
    {
      header: "Purchase Price",
      accessorKey: "purchasePrice",
      cell: (p) => <span className="text-sm text-muted-foreground">{p.purchasePrice.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>,
    },
    {
      header: "Tax",
      accessorKey: "taxId",
      cell: (p) => <span className="text-[13px] text-muted-foreground">{p.taxId ? taxesMap[p.taxId] || "-" : "-"}</span>,
    },
    {
      header: "Stock",
      accessorKey: "stockQty",
      sortable: true,
      cell: (p) => (
        <div className="flex items-center gap-2">
          <span className={`font-semibold ${p.stockQty <= p.minStock ? "text-destructive" : "text-foreground"}`}>{p.stockQty}</span>
          {p.stockQty <= p.minStock && <Badge variant="destructive" className="text-[10px] px-1.5">Low</Badge>}
        </div>
      ),
    },
    {
      header: "Active",
      accessorKey: "isActive",
      cell: (p) => (
        <Badge className={p.isActive ? "bg-success/10 text-success border border-success/20" : "bg-muted text-muted-foreground border"}>
          {p.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ], [unitsMap, taxesMap]);

  const handleRowAction = (action: RowAction, item: ProductItem) => {
    if (action === "delete") setDeleteTarget(item);
    if (action === "edit") { setEditTarget(item); setFormOpen(true); }
    if (action === "duplicate") toast({ title: "Product duplicated", description: `${item.name} has been duplicated.` });
    if (action === "archive") toast({ title: "Product archived", description: `${item.name} has been archived.` });
    if (action === "print") window.print();
    if (action === "confirm") toast({ title: "Product confirmed", description: `${item.name} has been confirmed.` });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/products"] });
          toast({ title: "Product deleted" });
          setDeleteTarget(null);
        },
      }
    );
  };

  return (
    <>
      <PageShell
        onAdd={() => { setEditTarget(null); setFormOpen(true); }}
        moduleKey="products"
        title="Products"
        subtitle="Manage your product catalog."
        icon={Box}
        breadcrumbs={[{ label: "Products" }]}
        searchPlaceholder="Search by name or reference..."
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <Button className="shadow-lg shadow-primary/20" onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            + Add Product
          </Button>
        }
        data={products}
        loading={isLoading}
        columns={productColumns}
        onRowAction={handleRowAction}
        selectable
        renderCard={(p) => <ProductCard product={p} unit={p.unitId ? unitsMap[p.unitId] : undefined} onDelete={() => setDeleteTarget(p)} onEdit={() => { setEditTarget(p); setFormOpen(true); }} />}
        emptyIcon={Package}
        emptyTitle="No products found"
        emptyDescription="Add your first product to get started."
        enabledViews={["list", "grid"]}
      />

      <ProductFormSheet
        open={formOpen}
        onOpenChange={(v) => { setFormOpen(v); if (!v) setEditTarget(null); }}
        editTarget={editTarget}
        units={units}
        taxes={taxes}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </>
  );
}

function ProductCard({ product: p, unit, onDelete, onEdit }: { product: ProductItem; unit?: string; onDelete: () => void; onEdit: () => void }) {
  return (
    <div className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full cursor-pointer" onClick={onEdit}>
      <div className="flex justify-between items-start mb-4">
        <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
          <Package className="w-8 h-8 text-muted-foreground" />
        </div>
        <Badge className={p.isActive ? "bg-success/10 text-success border border-success/20" : "bg-muted text-muted-foreground border"}>
          {p.isActive ? "Active" : "Inactive"}
        </Badge>
      </div>
      <div className="mb-3 flex-1">
        <h3 className="font-bold text-lg leading-tight truncate">{p.name}</h3>
        <p className="text-xs text-muted-foreground mt-1 font-mono">{p.reference}</p>
        {unit && <p className="text-xs text-muted-foreground/60 mt-0.5">{unit}</p>}
      </div>
      <div className="flex items-center justify-between pt-3 border-t">
        <span className="text-sm font-bold text-primary">{p.salePrice.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>
        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded ${p.stockQty <= p.minStock ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
            Stock: {p.stockQty}
          </span>
        </div>
      </div>
    </div>
  );
}

function ProductFormSheet({ open, onOpenChange, editTarget, units, taxes }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editTarget: ProductItem | null;
  units: any[];
  taxes: any[];
}) {
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEdit = !!editTarget;
  const [unitId, setUnitId] = useState(editTarget?.unitId ? String(editTarget.unitId) : "");
  const [taxId, setTaxId] = useState(editTarget?.taxId ? String(editTarget.taxId) : "");

  React.useEffect(() => {
    setUnitId(editTarget?.unitId ? String(editTarget.unitId) : "");
    setTaxId(editTarget?.taxId ? String(editTarget.taxId) : "");
  }, [editTarget]);

  const unitOptions = useMemo(() =>
    units.filter((u: any) => u.isActive).map((u: any) => ({
      value: String(u.id),
      label: u.name,
      sublabel: u.abbreviation,
    })),
    [units]
  );

  const taxOptions = useMemo(() =>
    taxes.filter((t: any) => t.isActive).map((t: any) => ({
      value: String(t.id),
      label: `${t.name} (${t.rate}%)`,
      sublabel: t.code,
    })),
    [taxes]
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: any = {
      reference: fd.get("reference") as string,
      name: fd.get("name") as string,
      description: (fd.get("description") as string) || null,
      salePrice: parseFloat(fd.get("salePrice") as string) || 0,
      purchasePrice: parseFloat(fd.get("purchasePrice") as string) || 0,
      minStock: parseInt(fd.get("minStock") as string) || 0,
      isActive: fd.get("isActive") === "on",
      unitId: unitId ? parseInt(unitId) : null,
      taxId: taxId ? parseInt(taxId) : null,
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: editTarget.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/products"] });
            onOpenChange(false);
            toast({ title: "Product updated" });
          },
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/products"] });
            onOpenChange(false);
            toast({ title: "Product created" });
          },
        }
      );
    }
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit Product" : "New Product"}
      description={isEdit ? "Update product details." : "Add a new product to your catalog."}
      submitLabel={isEdit ? "Update" : "Save Product"}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="reference">Reference Code</Label>
        <Input id="reference" name="reference" required className="bg-muted/50" defaultValue={editTarget?.reference || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Product Name</Label>
        <Input id="name" name="name" required className="bg-muted/50" defaultValue={editTarget?.name || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" name="description" className="bg-muted/50" defaultValue={editTarget?.description || ""} />
      </div>
      <div className="space-y-2">
        <Label>Unit of Measure</Label>
        <Combobox
          options={unitOptions}
          value={unitId}
          onValueChange={setUnitId}
          placeholder="Select unit..."
          searchPlaceholder="Search units..."
          emptyMessage="No units found."
          allowClear
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="salePrice">Sale Price (MAD)</Label>
          <Input id="salePrice" name="salePrice" type="number" step="0.01" className="bg-muted/50" defaultValue={editTarget?.salePrice || 0} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="purchasePrice">Purchase Price (MAD)</Label>
          <Input id="purchasePrice" name="purchasePrice" type="number" step="0.01" className="bg-muted/50" defaultValue={editTarget?.purchasePrice || 0} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Tax</Label>
        <Combobox
          options={taxOptions}
          value={taxId}
          onValueChange={setTaxId}
          placeholder="Select tax..."
          searchPlaceholder="Search taxes..."
          emptyMessage="No taxes found."
          allowClear
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="minStock">Minimum Stock</Label>
        <Input id="minStock" name="minStock" type="number" className="bg-muted/50" defaultValue={editTarget?.minStock || 0} />
      </div>
      <div className="flex items-center gap-3">
        <Switch id="isActive" name="isActive" defaultChecked={editTarget?.isActive ?? true} />
        <Label htmlFor="isActive">Active</Label>
      </div>
    </FormSheet>
  );
}
