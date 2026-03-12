import React from "react";
import {
  Building2, Save, MapPin, Globe, FileText, Landmark,
} from "lucide-react";
import { useGetCompanySettings, useUpdateCompanySettings } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function CompanySettings() {
  const { data: settings, isLoading } = useGetCompanySettings();
  const updateMutation = useUpdateCompanySettings();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: fd.get("name") as string,
      legalForm: fd.get("legalForm") as string,
      ice: fd.get("ice") as string,
      if_number: fd.get("if_number") as string,
      rc: fd.get("rc") as string,
      cnss: fd.get("cnss") as string,
      patente: fd.get("patente") as string,
      address: fd.get("address") as string,
      city: fd.get("city") as string,
      country: fd.get("country") as string,
      email: fd.get("email") as string,
      phone: fd.get("phone") as string,
      website: fd.get("website") as string,
      bankName: fd.get("bankName") as string,
      bankAccount: fd.get("bankAccount") as string,
      bankSwift: fd.get("bankSwift") as string,
    };

    updateMutation.mutate(
      { data },
      {
        onSuccess: () => toast({ title: "Settings Saved", description: "Company information updated successfully." }),
        onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to save settings." }),
      }
    );
  };

  if (isLoading)
    return <div className="h-64 flex items-center justify-center text-slate-500 animate-pulse">Loading...</div>;

  return (
    <div className="space-y-4 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Company Information</h1>
        <p className="text-sm text-slate-500 mt-0.5">Legal and contact information for your organization.</p>
      </div>

      <Card className="shadow-sm border-slate-200">
        <form onSubmit={handleSubmit}>
          <CardContent className="p-0">
            <div className="p-8 space-y-10">
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">General Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-11">
                  <div className="space-y-2">
                    <Label htmlFor="name">Company Name <span className="text-red-500">*</span></Label>
                    <Input id="name" name="name" defaultValue={settings?.name} required className="bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="legalForm">Legal Form</Label>
                    <Input id="legalForm" name="legalForm" defaultValue={settings?.legalForm || ""} className="bg-slate-50" placeholder="e.g. SARL" />
                  </div>
                </div>
              </section>

              <Separator />

              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Legal Identifiers (Morocco)</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pl-11">
                  <div className="space-y-2">
                    <Label htmlFor="ice">ICE (Identifiant Commun de l'Entreprise)</Label>
                    <Input id="ice" name="ice" defaultValue={settings?.ice || ""} className="bg-slate-50 font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="if_number">IF (Identifiant Fiscal)</Label>
                    <Input id="if_number" name="if_number" defaultValue={settings?.if_number || ""} className="bg-slate-50 font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rc">RC (Registre de Commerce)</Label>
                    <Input id="rc" name="rc" defaultValue={settings?.rc || ""} className="bg-slate-50 font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="patente">Patente</Label>
                    <Input id="patente" name="patente" defaultValue={settings?.patente || ""} className="bg-slate-50 font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cnss">CNSS Number</Label>
                    <Input id="cnss" name="cnss" defaultValue={settings?.cnss || ""} className="bg-slate-50 font-mono text-sm" />
                  </div>
                </div>
              </section>

              <Separator />

              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Contact & Location</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-11">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" name="address" defaultValue={settings?.address || ""} className="bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" name="city" defaultValue={settings?.city || ""} className="bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" name="country" defaultValue={settings?.country || "Maroc"} className="bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Public Email</Label>
                    <Input id="email" name="email" type="email" defaultValue={settings?.email || ""} className="bg-slate-50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" name="phone" defaultValue={settings?.phone || ""} className="bg-slate-50" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" name="website" type="url" defaultValue={settings?.website || ""} className="bg-slate-50" />
                  </div>
                </div>
              </section>

              <Separator />

              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Bank Details</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-11">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input id="bankName" name="bankName" defaultValue={(settings as any)?.bankName || ""} className="bg-slate-50" placeholder="e.g. Attijariwafa Bank" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bankSwift">SWIFT/BIC</Label>
                    <Input id="bankSwift" name="bankSwift" defaultValue={(settings as any)?.bankSwift || ""} className="bg-slate-50 font-mono text-sm" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="bankAccount">Account Number (RIB)</Label>
                    <Input id="bankAccount" name="bankAccount" defaultValue={(settings as any)?.bankAccount || ""} className="bg-slate-50 font-mono text-sm" placeholder="24 digits" />
                  </div>
                </div>
              </section>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 rounded-b-xl sticky bottom-0">
              <Button type="button" variant="outline" className="bg-white">Cancel</Button>
              <Button type="submit" disabled={updateMutation.isPending} className="shadow-md shadow-primary/20">
                <Save className="w-4 h-4 mr-2" />
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
