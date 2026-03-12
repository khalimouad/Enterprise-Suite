import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { useListUnits, useCreateUnit, useUpdateUnit, useDeleteUnit, Unit, UnitType } from "@workspace/api-client-react";
import { Scale } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const columns: ColumnDef<Unit>[] = [
  { header: "Name", accessorKey: "name", className: "font-medium" },
  { 
    header: "Abbreviation", 
    cell: (item) => <Badge variant="secondary" className="font-mono">{item.abbreviation}</Badge> 
  },
  { 
    header: "Type", 
    cell: (item) => (
      <Badge variant="outline" className="capitalize text-slate-600 bg-slate-50">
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

function UnitForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      name: fd.get("name") as string,
      abbreviation: fd.get("abbreviation") as string,
      type: fd.get("type") as UnitType,
      isActive: fd.get("isActive") === "on",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Unit Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. Kilogram" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="abbreviation">Abbreviation <span className="text-red-500">*</span></Label>
        <Input id="abbreviation" name="abbreviation" defaultValue={initialData?.abbreviation || ""} required placeholder="e.g. kg" className="bg-slate-50 hover-elevate" />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="type">Unit Type</Label>
        <Select name="type" defaultValue={initialData?.type || "quantity"}>
          <SelectTrigger className="bg-slate-50 hover-elevate">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="quantity">Quantity (e.g. pieces)</SelectItem>
            <SelectItem value="mass">Mass / Weight (e.g. kg, lb)</SelectItem>
            <SelectItem value="length">Length (e.g. m, cm)</SelectItem>
            <SelectItem value="volume">Volume (e.g. L, ml)</SelectItem>
            <SelectItem value="time">Time (e.g. hours, days)</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this unit to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          {isSubmitting ? "Saving..." : "Save Unit"}
        </Button>
      </div>
    </form>
  );
}

export default function UnitsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListUnits();
  const createMutation = useCreateUnit();
  const updateMutation = useUpdateUnit();
  const deleteMutation = useDeleteUnit();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleAdd = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/units"] });
        toast({ title: "Success", description: "Unit created successfully." });
      }
    });
  };

  const handleEdit = (id: string | number, data: any) => {
    updateMutation.mutate({ id: Number(id), data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/units"] });
        toast({ title: "Success", description: "Unit updated successfully." });
      }
    });
  };

  const handleDelete = (item: Unit) => {
    deleteMutation.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/units"] });
        toast({ title: "Success", description: "Unit deleted successfully." });
      }
    });
  };

  const filteredData = (data || []).filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.abbreviation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Units of Measure"
      description="Manage units for inventory and billing."
      icon={Scale}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Units of Measure" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={isLoading}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={UnitForm}
      isSubmitting={isSubmitting}
      identifierField="name"
    />
  );
}
