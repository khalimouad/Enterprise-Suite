import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface LegalForm {
  id: string;
  name: string;
  isActive: boolean;
}

const initialData: LegalForm[] = [
  { id: "1", name: "SARL", isActive: true },
  { id: "2", name: "SA", isActive: true },
  { id: "3", name: "SNC", isActive: true },
  { id: "4", name: "SARL AU", isActive: true },
  { id: "5", name: "SAS", isActive: true },
  { id: "6", name: "Auto-entrepreneur", isActive: true },
  { id: "7", name: "Établissement Public", isActive: true },
];

const columns: ColumnDef<LegalForm>[] = [
  { header: "Name", accessorKey: "name", className: "font-medium" },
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

function LegalFormForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      name: fd.get("name") as string,
      isActive: fd.get("isActive") === "on",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Legal Form Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. SARL" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this legal form to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          Save Legal Form
        </Button>
      </div>
    </form>
  );
}

export default function LegalFormsPage() {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<LegalForm[]>(initialData);
  const { toast } = useToast();

  const handleAdd = (formData: any) => {
    const newItem = { ...formData, id: Math.random().toString(36).substring(7) };
    setData([...data, newItem]);
    toast({ title: "Success", description: "Legal form created successfully." });
  };

  const handleEdit = (id: string | number, formData: any) => {
    setData(data.map(item => item.id === id ? { ...item, ...formData } : item));
    toast({ title: "Success", description: "Legal form updated successfully." });
  };

  const handleDelete = (item: LegalForm) => {
    setData(data.filter(i => i.id !== item.id));
    toast({ title: "Success", description: "Legal form deleted successfully." });
  };

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Legal Forms"
      description="Manage legal entity types."
      icon={FileText}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Legal Forms" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={false}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={LegalFormForm}
      isSubmitting={false}
      identifierField="name"
    />
  );
}
