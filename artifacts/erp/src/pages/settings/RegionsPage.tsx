import React, { useState } from "react";
import { DatasetPage, ColumnDef } from "@/components/settings/DatasetPage";
import { Map } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Region {
  id: string;
  code: string;
  name: string;
  country: string;
}

const initialData: Region[] = [
  { id: "1", code: "TTA", name: "Tanger-Tétouan-Al Hoceïma", country: "Maroc" },
  { id: "2", code: "ORI", name: "Oriental", country: "Maroc" },
  { id: "3", code: "FES", name: "Fès-Meknès", country: "Maroc" },
  { id: "4", code: "RBA", name: "Rabat-Salé-Kénitra", country: "Maroc" },
  { id: "5", code: "BEM", name: "Béni Mellal-Khénifra", country: "Maroc" },
  { id: "6", code: "CASA", name: "Casablanca-Settat", country: "Maroc" },
  { id: "7", code: "MAR", name: "Marrakech-Safi", country: "Maroc" },
  { id: "8", code: "DRA", name: "Drâa-Tafilalet", country: "Maroc" },
  { id: "9", code: "SOU", name: "Souss-Massa", country: "Maroc" },
  { id: "10", code: "GUE", name: "Guelmim-Oued Noun", country: "Maroc" },
  { id: "11", code: "LAY", name: "Laâyoune-Sakia El Hamra", country: "Maroc" },
  { id: "12", code: "DAK", name: "Dakhla-Oued Ed-Dahab", country: "Maroc" },
];

const columns: ColumnDef<Region>[] = [
  { header: "Code", accessorKey: "code", className: "font-mono font-medium" },
  { header: "Name", accessorKey: "name", className: "font-medium" },
  { 
    header: "Country", 
    cell: (item) => <Badge variant="secondary">{item.country}</Badge> 
  }
];

function RegionForm({ initialData, onSubmit, onCancel, isSubmitting }: any) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit({
      code: fd.get("code") as string,
      name: fd.get("name") as string,
      country: fd.get("country") as string,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="code">Code <span className="text-red-500">*</span></Label>
        <Input id="code" name="code" defaultValue={initialData?.code || ""} required placeholder="e.g. TTA" className="bg-slate-50 hover-elevate uppercase" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Region Name <span className="text-red-500">*</span></Label>
        <Input id="name" name="name" defaultValue={initialData?.name || ""} required placeholder="e.g. Tanger-Tétouan-Al Hoceïma" className="bg-slate-50 hover-elevate" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Input id="country" name="country" defaultValue={initialData?.country || "Maroc"} required className="bg-slate-50 hover-elevate" />
      </div>

      <div className="pt-6 flex gap-3 justify-end border-t border-slate-100 mt-6 sticky bottom-0 bg-white pb-4">
        <Button type="button" variant="outline" onClick={onCancel} className="bg-white hover-elevate">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="shadow-md shadow-primary/20">
          Save Region
        </Button>
      </div>
    </form>
  );
}

export default function RegionsPage() {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Region[]>(initialData);
  const { toast } = useToast();

  const handleAdd = (formData: any) => {
    const newItem = { ...formData, id: Math.random().toString(36).substring(7) };
    setData([...data, newItem]);
    toast({ title: "Success", description: "Region created successfully." });
  };

  const handleEdit = (id: string | number, formData: any) => {
    setData(data.map(item => item.id === id ? { ...item, ...formData } : item));
    toast({ title: "Success", description: "Region updated successfully." });
  };

  const handleDelete = (item: Region) => {
    setData(data.filter(i => i.id !== item.id));
    toast({ title: "Success", description: "Region deleted successfully." });
  };

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DatasetPage
      title="Regions"
      description="Manage administrative regions."
      icon={Map}
      breadcrumbs={[
        { label: "Settings", href: "/settings/company" },
        { label: "Datasets" },
        { label: "Regions" }
      ]}
      columns={columns}
      data={filteredData}
      isLoading={false}
      searchValue={search}
      onSearchChange={setSearch}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      FormComponent={RegionForm}
      isSubmitting={false}
      identifierField="name"
    />
  );
}
