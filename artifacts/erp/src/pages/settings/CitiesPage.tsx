import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { useListCities, useCreateCity, useUpdateCity, useDeleteCity, City } from "@workspace/api-client-react";
import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const columns: ColumnDef<City>[] = [
  { header: "Name", accessorKey: "name", className: "font-medium" },
  { header: "Region", accessorKey: "region" },
  { header: "Postal Code", accessorKey: "postalCode" },
  { header: "Country", accessorKey: "country" },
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

function CityForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      name: fd.get("name") as string,
      region: fd.get("region") as string,
      postalCode: fd.get("postalCode") as string,
      country: fd.get("country") as string,
      isActive: fd.get("isActive") === "on",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">City Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. Casablanca" className="bg-slate-50 hover-elevate" />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="region">Region</Label>
        <Input id="region" name="region" defaultValue={initialData?.region || ""} placeholder="e.g. Casablanca-Settat" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="postalCode">Postal Code</Label>
          <Input id="postalCode" name="postalCode" defaultValue={initialData?.postalCode || ""} placeholder="e.g. 20000" className="bg-slate-50 hover-elevate" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input id="country" name="country" defaultValue={initialData?.country || "Maroc"} required className="bg-slate-50 hover-elevate" />
        </div>
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this city to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          {isSubmitting ? "Saving..." : "Save City"}
        </Button>
      </div>
    </form>
  );
}

export default function CitiesPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListCities();
  const createMutation = useCreateCity();
  const updateMutation = useUpdateCity();
  const deleteMutation = useDeleteCity();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleAdd = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/cities"] });
        toast({ title: "Success", description: "City created successfully." });
      }
    });
  };

  const handleEdit = (id: string | number, data: any) => {
    updateMutation.mutate({ id: Number(id), data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/cities"] });
        toast({ title: "Success", description: "City updated successfully." });
      }
    });
  };

  const handleDelete = (item: City) => {
    deleteMutation.mutate({ id: item.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/cities"] });
        toast({ title: "Success", description: "City deleted successfully." });
      }
    });
  };

  const filteredData = (data || []).filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    (item.region && item.region.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DatasetPage
      title="Cities & Regions"
      description="Manage cities and regions for addresses."
      icon={MapPin}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Cities & Regions" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={isLoading}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={CityForm}
      isSubmitting={isSubmitting}
      identifierField="name"
    />
  );
}
