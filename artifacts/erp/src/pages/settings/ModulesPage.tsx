import React, { useState } from "react";
import {
  Blocks, ShoppingCart, Package, Factory, Calculator, UserCheck, Megaphone, BarChart3,
  ChevronRight, Home,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface Module {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  icon: React.ElementType;
  color: string;
}

const initialModules: Module[] = [
  { id: "sales", name: "Sales", description: "Manage quotes, orders, and invoices.", isActive: true, icon: ShoppingCart, color: "bg-emerald-50 text-emerald-600 border-emerald-200" },
  { id: "purchases", name: "Purchases", description: "Manage purchase orders and supplier bills.", isActive: true, icon: Package, color: "bg-amber-50 text-amber-600 border-amber-200" },
  { id: "inventory", name: "Inventory", description: "Track stock levels, movements, and warehouses.", isActive: true, icon: Factory, color: "bg-orange-50 text-orange-600 border-orange-200" },
  { id: "accounting", name: "Accounting", description: "General ledger, journal entries, and financial reports.", isActive: true, icon: Calculator, color: "bg-violet-50 text-violet-600 border-violet-200" },
  { id: "hr", name: "HR & Payroll", description: "Manage employees, attendance, and payroll.", isActive: false, icon: UserCheck, color: "bg-pink-50 text-pink-600 border-pink-200" },
  { id: "crm", name: "CRM", description: "Customer relationship management and pipelines.", isActive: true, icon: Megaphone, color: "bg-cyan-50 text-cyan-600 border-cyan-200" },
  { id: "manufacturing", name: "Manufacturing", description: "Manage bills of materials and work orders.", isActive: false, icon: Factory, color: "bg-rose-50 text-rose-600 border-rose-200" },
  { id: "reports", name: "Reports", description: "Advanced analytics and custom reporting.", isActive: true, icon: BarChart3, color: "bg-indigo-50 text-indigo-600 border-indigo-200" },
];

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>(initialModules);
  const { toast } = useToast();

  const handleToggle = (id: string, checked: boolean) => {
    setModules(modules.map((m) => (m.id === id ? { ...m, isActive: checked } : m)));
    toast({
      title: "Module Updated",
      description: `The module has been ${checked ? "enabled" : "disabled"}.`,
    });
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Home className="w-4 h-4" />
        <ChevronRight className="w-4 h-4" />
        <Link href="/settings/company" className="hover:text-slate-900 transition-colors">Settings</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">Modules</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <Blocks className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Modules</h1>
          <p className="text-sm text-slate-500 mt-0.5">Enable or disable features across your organization.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
        {modules.map((mod) => {
          const ModIcon = mod.icon;
          return (
            <Card key={mod.id} className={`shadow-sm border transition-all duration-200 ${mod.isActive ? "bg-white border-slate-200" : "bg-slate-50/50 border-slate-200/60"}`}>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${mod.color}`}>
                    <ModIcon className="w-5 h-5" />
                  </div>
                  <Switch
                    checked={mod.isActive}
                    onCheckedChange={(checked) => handleToggle(mod.id, checked)}
                  />
                </div>
                <h3 className={`text-base font-bold mb-1 ${mod.isActive ? "text-slate-900" : "text-slate-500"}`}>{mod.name}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{mod.description}</p>
                <div className="mt-3">
                  <Badge variant="outline" className={mod.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs" : "bg-slate-100 text-slate-500 border-slate-200 text-xs"}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${mod.isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
                    {mod.isActive ? "Active" : "Disabled"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
