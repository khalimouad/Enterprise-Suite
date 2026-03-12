import React from "react";
import { Link, useLocation } from "wouter";
import { 
  Building2, Globe, MapPin, Receipt, CreditCard, Scale, 
  Save
} from "lucide-react";
import { useGetCompanySettings, useUpdateCompanySettings } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

const tabs = [
  { id: "company", name: "Company Info", icon: Building2 },
  { id: "currencies", name: "Currencies", icon: Globe },
  { id: "cities", name: "Cities & Regions", icon: MapPin },
  { id: "taxes", name: "Taxes", icon: Receipt },
  { id: "payment-terms", name: "Payment Terms", icon: CreditCard },
  { id: "units", name: "Units of Measure", icon: Scale },
];

export default function Settings({ activeTab = "company" }: { activeTab?: string }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-1">Manage system configurations and company details.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Nav Tabs */}
        <Card className="w-full md:w-64 shrink-0 shadow-sm border-slate-200">
          <CardContent className="p-2">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <Button 
                    key={tab.id}
                    asChild
                    variant="ghost" 
                    className={`w-full justify-start ${isActive ? 'bg-primary/10 text-primary font-semibold hover:bg-primary/15' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
                  >
                    <Link href={`/settings${tab.id === 'company' ? '' : `/${tab.id}`}`}>
                      <tab.icon className={`w-4 h-4 mr-3 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                      {tab.name}
                    </Link>
                  </Button>
                )
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Content Area */}
        <div className="flex-1 min-w-0 w-full">
          {activeTab === "company" && <CompanySettingsTab />}
          {activeTab !== "company" && (
            <Card className="shadow-sm border-slate-200 h-96 flex flex-col items-center justify-center text-slate-500">
              <Settings className="w-12 h-12 mb-4 text-slate-300" />
              <h2 className="text-lg font-medium text-slate-900 mb-1">{tabs.find(t => t.id === activeTab)?.name} Configuration</h2>
              <p className="text-sm">This module is under construction.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function CompanySettingsTab() {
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
      rc: fd.get("rc") as string,
      patente: fd.get("patente") as string,
      address: fd.get("address") as string,
      city: fd.get("city") as string,
      country: fd.get("country") as string,
      email: fd.get("email") as string,
      phone: fd.get("phone") as string,
      website: fd.get("website") as string,
    };

    updateMutation.mutate({ data }, {
      onSuccess: () => toast({ title: "Settings Saved", description: "Company information updated successfully." }),
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to save settings." })
    });
  };

  if (isLoading) return <div className="h-64 flex items-center justify-center text-slate-500">Loading...</div>;

  return (
    <Card className="shadow-sm border-slate-200">
      <CardHeader className="border-b border-slate-100 bg-slate-50/50 pb-4">
        <CardTitle className="text-xl text-slate-900">Company Information</CardTitle>
        <CardDescription>Legal and contact information for your organization used on documents.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-8">
            {/* Block 1 */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">General</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Company Name</Label>
                  <Input id="name" name="name" defaultValue={settings?.name} required className="bg-slate-50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="legalForm">Legal Form</Label>
                  <Input id="legalForm" name="legalForm" defaultValue={settings?.legalForm || ""} className="bg-slate-50" placeholder="e.g. SARL" />
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Block 2 */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">Legal Identifiers (Morocco)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="ice">ICE (Identifiant Commun de l'Entreprise)</Label>
                  <Input id="ice" name="ice" defaultValue={settings?.ice || ""} className="bg-slate-50 font-mono text-sm" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rc">RC (Registre de Commerce)</Label>
                  <Input id="rc" name="rc" defaultValue={settings?.rc || ""} className="bg-slate-50 font-mono text-sm" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patente">Patente</Label>
                  <Input id="patente" name="patente" defaultValue={settings?.patente || ""} className="bg-slate-50 font-mono text-sm" />
                </div>
              </div>
            </div>

            <Separator />

            {/* Block 3 */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">Contact & Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              </div>
            </div>
          </div>
          
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
            <Button type="submit" disabled={updateMutation.isPending} className="shadow-md shadow-primary/20">
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
