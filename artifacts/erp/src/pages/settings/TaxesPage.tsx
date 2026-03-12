import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { useListTaxes, useCreateTax, useUpdateTax, useDeleteTax, Tax, TaxType } from "@workspace/api-client-react";
import { Receipt } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const columns: ColumnDef<Tax>[] = [
  { header: "Code", accessorKey: "code", className: "font-mono font-medium" },
  { header: "Name", accessorKey: "name" },
  { 
    header: "Rate (%)", 
    cell: (item) => `${item.rate}%`
  },
  { 
    header: "Type", 
    cell: (item) => (
      <Badge variant="secondary" className="capitalize bg-indigo-50 text-indigo-700 border-indigo-200">
        {item.type}
      </Badge>
    ) 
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

function TaxForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      code: fd.get("code") as string,
      name: fd.get("name") as string,
      rate: Number(fd.get("rate")),
      type: fd.get("type") as TaxType,
      description: fd.get("description") as string,
      isActive: fd.get("isActive") === "on",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="code">Tax Code <span className="text-red-500">*</span></Label>
          <Input id="code" name="code" defaultValue={initialData?.code || ""} required placeholder="e.g. TVA20" className="bg-slate-50 hover-elevate uppercase" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="rate">Rate (%) <span className="text-red-500">*</span></Label>
          <Input id="rate" name="rate" type="number" step="0.01" defaultValue={initialData?.rate || ""} required placeholder="e.g. 20" className="bg-slate-50 hover-elevate" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Tax Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. TVA 20%" className="bg-slate-50 hover-elevate" />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="type">Tax Type</Label>
        <Select name="type" defaultValue={initialData?.type || "vat"}>
          <SelectTrigger className="bg-slate-50 hover-elevate">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="vat">VAT (TVA)</SelectItem>
            <SelectItem value="withholding">Withholding Tax (Retenue à la source)</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={initialData?.description || ""} placeholder="Optional details..." className="bg-slate-50 hover-elevate resize-none" rows={3} />
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this tax to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          {isSubmitting ? "Saving..." : "Save Tax"}
        </Button>
      </div>
    </form>
  );
}

export default function TaxesPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListTaxes();
  const createMutation = useCreateTax();
  const updateMutation = useUpdateTax();
  const deleteMutation = useDeleteTax();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleAdd = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/taxes"] });
        toast({ title: "Success", description: "Tax created successfully." });
      }
    });
  };

  const handleEdit = (id: string | number, data: any) => {
    updateMutation.mutate({ id: Number(id), data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/taxes"] });
        toast({ title: "Success", description: "Tax updated successfully." });
      }
    });
  };

  const handleDelete = (item: Tax) => {
    deleteMutation.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/taxes"] });
        toast({ title: "Success", description: "Tax deleted successfully." });
      }
    });
  };

  const filteredData = (data || []).filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Taxes"
      description="Manage tax rates and rules."
      icon={Receipt}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Taxes" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={isLoading}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={TaxForm}
      isSubmitting={isSubmitting}
      identifierField="name"
    />
  );
}
