import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { useListCurrencies, useCreateCurrency, useUpdateCurrency, useDeleteCurrency, Currency } from "@workspace/api-client-react";
import { Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const columns: ColumnDef<Currency>[] = [
  { header: "Code", accessorKey: "code", className: "font-mono font-medium" },
  { header: "Name", accessorKey: "name" },
  { header: "Symbol", accessorKey: "symbol" },
  { header: "Exchange Rate", accessorKey: "exchangeRate" },
  { 
    header: "Default", 
    cell: (item) => item.isDefault ? <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/15">Default</Badge> : null 
  },
  { 
    header: "Status", 
    cell: (item) => (
      <Badge variant="outline" className={item.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-600 border-slate-200"}>
        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${item.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
        {item.isActive ? "Active" : "Inactive"}
      </Badge>
    ) 
  }
];

function CurrencyForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      code: fd.get("code") as string,
      name: fd.get("name") as string,
      symbol: fd.get("symbol") as string,
      exchangeRate: Number(fd.get("exchangeRate")),
      decimalPlaces: Number(fd.get("decimalPlaces")),
      isDefault: fd.get("isDefault") === "on",
      isActive: fd.get("isActive") === "on",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="code">Currency Code</Label>
        <Input id="code" name="code" defaultValue={initialData?.code || ""} required placeholder="e.g. MAD" className="bg-slate-50 hover-elevate uppercase" maxLength={3} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Currency Name</Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. Moroccan Dirham" className="bg-slate-50 hover-elevate" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="symbol">Symbol</Label>
          <Input id="symbol" name="symbol" defaultValue={initialData?.symbol || ""} required placeholder="e.g. DH" className="bg-slate-50 hover-elevate" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="decimalPlaces">Decimal Places</Label>
          <Input id="decimalPlaces" name="decimalPlaces" type="number" defaultValue={initialData?.decimalPlaces ?? 2} required min={0} max={4} className="bg-slate-50 hover-elevate" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="exchangeRate">Exchange Rate (Base)</Label>
        <Input id="exchangeRate" name="exchangeRate" type="number" step="0.000001" defaultValue={initialData?.exchangeRate ?? 1} required className="bg-slate-50 hover-elevate" />
      </div>
      
      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isDefault" className="text-base">Default Currency</Label>
          <p className="text-xs text-slate-500">Set as the primary system currency</p>
        </div>
        <Switch id="isDefault" name="isDefault" defaultChecked={initialData?.isDefault} />
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this currency to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          {isSubmitting ? "Saving..." : "Save Currency"}
        </Button>
      </div>
    </form>
  );
}

export default function CurrenciesPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListCurrencies();
  const createMutation = useCreateCurrency();
  const updateMutation = useUpdateCurrency();
  const deleteMutation = useDeleteCurrency();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleAdd = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/currencies"] });
        toast({ title: "Success", description: "Currency created successfully." });
      }
    });
  };

  const handleEdit = (id: string | number, data: any) => {
    updateMutation.mutate({ id: Number(id), data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/currencies"] });
        toast({ title: "Success", description: "Currency updated successfully." });
      }
    });
  };

  const handleDelete = (item: Currency) => {
    deleteMutation.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/currencies"] });
        toast({ title: "Success", description: "Currency deleted successfully." });
      }
    });
  };

  const filteredData = (data || []).filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Currencies"
      description="Manage the currencies used for transactions."
      icon={Globe}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Currencies" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={isLoading}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={CurrencyForm}
      isSubmitting={isSubmitting}
      identifierField="name"
    />
  );
}
