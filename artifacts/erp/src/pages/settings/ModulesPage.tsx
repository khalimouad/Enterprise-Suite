import React, { useState } from "react";
import { Blocks } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ChevronRight, Home } from "lucide-react";

interface Module {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

const initialModules: Module[] = [
  { id: "sales", name: "Sales", description: "Manage quotes, orders, and invoices.", isActive: true },
  { id: "purchases", name: "Purchases", description: "Manage purchase orders and supplier bills.", isActive: true },
  { id: "inventory", name: "Inventory", description: "Track stock levels, movements, and warehouses.", isActive: true },
  { id: "accounting", name: "Accounting", description: "General ledger, journal entries, and financial reports.", isActive: true },
  { id: "hr", name: "HR & Payroll", description: "Manage employees, attendance, and payroll.", isActive: false },
  { id: "crm", name: "CRM", description: "Customer relationship management and pipelines.", isActive: true },
  { id: "manufacturing", name: "Manufacturing", description: "Manage bills of materials and work orders.", isActive: false },
  { id: "reports", name: "Reports", description: "Advanced analytics and custom reporting.", isActive: true },
];

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>(initialModules);
  const { toast } = useToast();

  const handleToggle = (id: string, checked: boolean) => {
    setModules(modules.map(m => m.id === id ? { ...m, isActive: checked } : m));
    toast({ 
      title: "Module Updated", 
      description: `The module has been ${checked ? 'enabled' : 'disabled'}.`
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
        <Home className="w-4 h-4" />
        <ChevronRight className="w-4 h-4" />
        <Link href="/settings/company" className="hover:text-slate-900 transition-colors">Settings</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">Modules</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <Blocks className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Modules</h1>
          <p className="text-slate-500 mt-1">Enable or disable features across your organization.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
        {modules.map((mod) => (
          <Card key={mod.id} className={`shadow-sm border-slate-200 transition-all duration-200 ${mod.isActive ? 'bg-white' : 'bg-slate-50/50'}`}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <Badge variant="outline" className={mod.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${mod.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                  {mod.isActive ? "Active" : "Disabled"}
                </Badge>
                <Switch 
                  checked={mod.isActive} 
                  onCheckedChange={(checked) => handleToggle(mod.id, checked)}
                />
              </div>
              <h3 className={`text-lg font-bold mb-1 ${mod.isActive ? 'text-slate-900' : 'text-slate-600'}`}>{mod.name}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{mod.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
