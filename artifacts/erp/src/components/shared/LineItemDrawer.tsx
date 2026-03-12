import React, { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Package, X } from "lucide-react";

export interface LineItemData {
  productId: string;
  description: string;
  qty: number;
  unitPrice: number;
  taxRate: number;
}

interface LineItemDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  line: LineItemData | null;
  lineIndex: number | null;
  isNew: boolean;
  productOptions: ComboboxOption[];
  productsMap: Record<string, any>;
  taxesMap: Record<number, number>;
  priceField: "salePrice" | "purchasePrice";
  onConfirm: (line: LineItemData, index: number | null) => void;
}

export function LineItemDrawer({
  open,
  onOpenChange,
  line,
  lineIndex,
  isNew,
  productOptions,
  productsMap,
  taxesMap,
  priceField,
  onConfirm,
}: LineItemDrawerProps) {
  const [draft, setDraft] = useState<LineItemData>({
    productId: "",
    description: "",
    qty: 1,
    unitPrice: 0,
    taxRate: 20,
  });

  useEffect(() => {
    if (open && line) {
      setDraft({ ...line });
    } else if (open && !line) {
      setDraft({ productId: "", description: "", qty: 1, unitPrice: 0, taxRate: 20 });
    }
  }, [open, line]);

  const updateField = (field: keyof LineItemData, value: any) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const selectProduct = (productId: string) => {
    const prod = productsMap[productId];
    if (prod) {
      setDraft((prev) => ({
        ...prev,
        productId,
        description: prod.name,
        unitPrice: prod[priceField],
        taxRate: prod.taxId && taxesMap[prod.taxId] !== undefined ? taxesMap[prod.taxId] : prev.taxRate,
      }));
    } else {
      setDraft((prev) => ({ ...prev, productId }));
    }
  };

  const subtotal = draft.qty * draft.unitPrice;
  const taxAmount = subtotal * (draft.taxRate / 100);

  const handleConfirm = () => {
    onConfirm(draft, lineIndex);
    onOpenChange(false);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="text-left pb-2">
          <DrawerTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            {isNew ? "Add Line Item" : `Edit Line ${lineIndex !== null ? lineIndex + 1 : ""}`}
          </DrawerTitle>
          <DrawerDescription>
            {isNew ? "Fill in the details for the new line item." : "Update the line item details."}
          </DrawerDescription>
        </DrawerHeader>

        <div className="px-4 pb-2 space-y-4 overflow-y-auto flex-1">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Product</Label>
            <Combobox
              options={productOptions}
              value={draft.productId}
              onValueChange={selectProduct}
              placeholder="Select product..."
              searchPlaceholder="Search products..."
              emptyMessage="No products found."
              allowClear
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Description</Label>
            <Input
              value={draft.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Item description"
              className="bg-muted/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Quantity</Label>
              <Input
                type="number"
                value={draft.qty}
                onChange={(e) => updateField("qty", parseFloat(e.target.value) || 0)}
                className="bg-muted/50"
                min={0}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Unit Price</Label>
              <Input
                type="number"
                step="0.01"
                value={draft.unitPrice}
                onChange={(e) => updateField("unitPrice", parseFloat(e.target.value) || 0)}
                className="bg-muted/50"
                min={0}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Tax Rate (%)</Label>
            <Input
              type="number"
              value={draft.taxRate}
              onChange={(e) => updateField("taxRate", parseFloat(e.target.value) || 0)}
              className="bg-muted/50"
              min={0}
            />
          </div>

          <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{subtotal.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax ({draft.taxRate}%)</span>
              <span className="font-medium">{taxAmount.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>
            </div>
            <div className="flex justify-between text-sm font-bold border-t pt-1.5">
              <span>Total</span>
              <span>{(subtotal + taxAmount).toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}</span>
            </div>
          </div>
        </div>

        <DrawerFooter className="pt-2">
          <Button onClick={handleConfirm} className="w-full">
            {isNew ? "Add Line" : "Save Changes"}
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full">
            Cancel
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

interface MobileLineItemCardProps {
  line: LineItemData;
  index: number;
  productsMap: Record<string, any>;
  onEdit: () => void;
  onRemove: () => void;
  canRemove: boolean;
}

export function MobileLineItemCard({ line, index, productsMap, onEdit, onRemove, canRemove }: MobileLineItemCardProps) {
  const product = line.productId ? productsMap[line.productId] : null;
  const name = product?.name || line.description || "Untitled item";
  const subtotal = line.qty * line.unitPrice;

  return (
    <div
      className="border rounded-lg p-3 bg-muted/20 flex items-center gap-3 active:bg-muted/40 transition-colors cursor-pointer"
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onEdit(); }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{name}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {line.qty} × {line.unitPrice.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-bold">
          {subtotal.toLocaleString("fr-MA", { style: "currency", currency: "MAD" })}
        </p>
      </div>
      {canRemove && (
        <button
          type="button"
          className="shrink-0 p-1.5 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
