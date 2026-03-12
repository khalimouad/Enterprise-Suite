import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { Tags } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Category {
  id: string;
  name: string;
  isActive: boolean;
}

const initialData: Category[] = [
  { id: "1", name: "Grossiste", isActive: true },
  { id: "2", name: "Détaillant", isActive: true },
  { id: "3", name: "Industriel", isActive: true },
  { id: "4", name: "Particulier", isActive: true },
  { id: "5", name: "IT", isActive: true },
  { id: "6", name: "BTP", isActive: true },
  { id: "7", name: "Agro-alimentaire", isActive: true },
  { id: "8", name: "Commerce International", isActive: true },
  { id: "9", name: "Services", isActive: true },
];

const columns: ColumnDef<Category>[] = [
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

function CategoryForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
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
        <Label htmlFor="name">Category Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. IT" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
        <div className="space-y-0.5">
          <Label htmlFor="isActive" className="text-base">Active Status</Label>
          <p className="text-xs text-slate-500">Allow this category to be used</p>
        </div>
        <Switch id="isActive" name="isActive" defaultChecked={initialData ? initialData.isActive : true} />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          Save Category
        </Button>
      </div>
    </form>
  );
}

export default function CategoriesPage() {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Category[]>(initialData);
  const { toast } = useToast();

  const handleAdd = (formData: any) => {
    const newItem = { ...formData, id: Math.random().toString(36).substring(7) };
    setData([...data, newItem]);
    toast({ title: "Success", description: "Category created successfully." });
  };

  const handleEdit = (id: string | number, formData: any) => {
    setData(data.map(item => item.id === id ? { ...item, ...formData } : item));
    toast({ title: "Success", description: "Category updated successfully." });
  };

  const handleDelete = (item: Category) => {
    setData(data.filter(i => i.id !== item.id));
    toast({ title: "Success", description: "Category deleted successfully." });
  };

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Contact Categories"
      description="Manage categories to organize your contacts."
      icon={Tags}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Contact Categories" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={false}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={CategoryForm}
      isSubmitting={false}
      identifierField="name"
    />
  );
}
