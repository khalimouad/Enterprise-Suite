import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { useListPaymentTerms, useCreatePaymentTerm, useUpdatePaymentTerm, useDeletePaymentTerm, PaymentTerm } from "@workspace/api-client-react";
import { CreditCard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const columns: ColumnDef<PaymentTerm>[] = [
  { header: "Name", accessorKey: "name", className: "font-medium" },
  { 
    header: "Days Net", 
    cell: (item) => (
      <div className="flex items-center gap-1.5">
        <span className="font-semibold text-slate-700">{item.daysNet}</span> 
        <span className="text-slate-500 text-sm">days</span>
      </div>
    )
  },
  { header: "Description", accessorKey: "description", className: "text-slate-500 truncate max-w-[200px]" },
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

function PaymentTermForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      name: fd.get("name") as string,
      daysNet: Number(fd.get("daysNet")),
      description: fd.get("description") as string,
      isActive: fd.get("isActive") === "on",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Term Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. Net 30" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="daysNet">Days Net <span className="text-red-500">*</span></Label>
        <div className="relative">
          <Input id="daysNet" name="daysNet" type="number" defaultValue={initialData?.daysNet ?? 0} required min={0} className="bg-slate-50 hover-elevate pr-12" />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none">days</div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={initialData?.description || ""} placeholder="Optional details..." className="bg-slate-50 hover-elevate resize-none" rows={3} />
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this term to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          {isSubmitting ? "Saving..." : "Save Payment Term"}
        </Button>
      </div>
    </form>
  );
}

export default function PaymentTermsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListPaymentTerms();
  const createMutation = useCreatePaymentTerm();
  const updateMutation = useUpdatePaymentTerm();
  const deleteMutation = useDeletePaymentTerm();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleAdd = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/payment-terms"] });
        toast({ title: "Success", description: "Payment term created successfully." });
      }
    });
  };

  const handleEdit = (id: string | number, data: any) => {
    updateMutation.mutate({ id: Number(id), data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/payment-terms"] });
        toast({ title: "Success", description: "Payment term updated successfully." });
      }
    });
  };

  const handleDelete = (item: PaymentTerm) => {
    deleteMutation.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/payment-terms"] });
        toast({ title: "Success", description: "Payment term deleted successfully." });
      }
    });
  };

  const filteredData = (data || []).filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Payment Terms"
      description="Manage payment terms for invoices and bills."
      icon={CreditCard}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Payment Terms" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={isLoading}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={PaymentTermForm}
      isSubmitting={isSubmitting}
      identifierField="name"
    />
  );
}
