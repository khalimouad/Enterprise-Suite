import React, { useState } from "react";
import {
  Building2, Users, UserRound, Activity, ArrowUpRight, ArrowDownRight,
  TrendingUp, ShoppingCart, Package, Calculator, UserCheck, BarChart3,
  Factory, Megaphone, Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetDashboardStats, useListContacts } from "@workspace/api-client-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, ComposedChart, Legend,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "wouter";

const chartData = [
  { name: "Mon", revenue: 12400, costs: 8200, profit: 4200 },
  { name: "Tue", revenue: 15600, costs: 9400, profit: 6200 },
  { name: "Wed", revenue: 9800, costs: 6100, profit: 3700 },
  { name: "Thu", revenue: 18200, costs: 11500, profit: 6700 },
  { name: "Fri", revenue: 14000, costs: 8800, profit: 5200 },
  { name: "Sat", revenue: 7200, costs: 4600, profit: 2600 },
  { name: "Sun", revenue: 5100, costs: 3200, profit: 1900 },
];

const moduleShortcuts = [
  { name: "Contacts", icon: Building2, color: "bg-blue-50 text-blue-600 border-blue-200", href: "/contacts" },
  { name: "Sales", icon: ShoppingCart, color: "bg-emerald-50 text-emerald-600 border-emerald-200", href: "#" },
  { name: "Purchases", icon: Package, color: "bg-amber-50 text-amber-600 border-amber-200", href: "#" },
  { name: "Inventory", icon: Factory, color: "bg-orange-50 text-orange-600 border-orange-200", href: "#" },
  { name: "Accounting", icon: Calculator, color: "bg-violet-50 text-violet-600 border-violet-200", href: "#" },
  { name: "HR", icon: UserCheck, color: "bg-pink-50 text-pink-600 border-pink-200", href: "#" },
  { name: "CRM", icon: Megaphone, color: "bg-cyan-50 text-cyan-600 border-cyan-200", href: "#" },
  { name: "Reports", icon: BarChart3, color: "bg-indigo-50 text-indigo-600 border-indigo-200", href: "#" },
];

type Period = "week" | "month" | "quarter";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();
  const { data: contactsRes } = useListContacts({});
  const [period, setPeriod] = useState<Period>("week");

  const recentContacts = contactsRes?.data?.slice(0, 5) || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-display font-bold text-slate-900">Overview</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  const d = stats || { totalContacts: 0, totalCustomers: 0, totalSuppliers: 0, totalUsers: 0, activeUsers: 0 };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Welcome back. Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Customers" value={d.totalCustomers} icon={Users} trend="+12%" trendUp color="bg-blue-50 text-blue-600" />
        <KPICard title="Total Suppliers" value={d.totalSuppliers} icon={Building2} trend="+4%" trendUp color="bg-indigo-50 text-indigo-600" />
        <KPICard title="System Users" value={d.totalUsers} icon={UserRound} trend="+0%" trendUp color="bg-slate-100 text-slate-600" />
        <KPICard title="Active Users" value={d.activeUsers} icon={Activity} trend="83%" trendUp color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Financial Overview</CardTitle>
              <CardDescription>Revenue vs costs</CardDescription>
            </div>
            <div className="flex bg-slate-100 p-0.5 rounded-lg">
              {(["week", "month", "quarter"] as Period[]).map((p) => (
                <Button
                  key={p}
                  variant="ghost"
                  size="sm"
                  className={`h-7 px-3 text-xs rounded-md ${period === p ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
                  onClick={() => setPeriod(p)}
                >
                  {p === "week" ? "This Week" : p === "month" ? "This Month" : "This Quarter"}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={40} name="Revenue" />
                  <Bar dataKey="costs" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40} name="Costs" />
                  <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} dot={false} name="Profit" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Contacts</CardTitle>
            <CardDescription>Latest additions</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <div className="space-y-4">
              {recentContacts.map((contact: any, i: number) => (
                <div key={contact.id || i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-slate-100 text-slate-600 font-medium text-xs">
                        {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : contact.firstName?.[0] || "C"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</p>
                      <p className="text-xs text-slate-500 capitalize">{contact.type}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={
                    contact.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs" :
                    contact.status === "inactive" ? "bg-slate-50 text-slate-600 border-slate-200 text-xs" :
                    "bg-red-50 text-red-700 border-red-200 text-xs"
                  }>
                    {contact.status}
                  </Badge>
                </div>
              ))}
              {recentContacts.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">No recent contacts.</div>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100">
              <Button asChild variant="ghost" size="sm" className="w-full text-primary hover:text-primary/90 hover:bg-primary/5">
                <Link href="/contacts">View all contacts</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Activity Feed</CardTitle>
            <CardDescription>Recent system activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { text: "New customer added: Entreprise ABC", time: "2 hours ago", icon: Building2 },
                { text: "User admin updated company settings", time: "5 hours ago", icon: UserRound },
                { text: "3 new currencies configured", time: "1 day ago", icon: Activity },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-700">{item.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1"><Clock className="w-3 h-3" /> {item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Access</CardTitle>
            <CardDescription>Module shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {moduleShortcuts.map((mod) => (
                <Link key={mod.name} href={mod.href}>
                  <div className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all hover:shadow-md cursor-pointer ${mod.color}`}>
                    <mod.icon className="w-6 h-6" />
                    <span className="text-xs font-semibold">{mod.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Plus(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
}

interface KPICardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend: string;
  trendUp: boolean;
  color: string;
}

function KPICard({ title, value, icon: Icon, trend, trendUp, color }: KPICardProps) {
  return (
    <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-full ${trendUp ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"}`}>
            {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {trend}
          </div>
        </div>
        <h3 className="text-slate-500 text-xs font-medium uppercase tracking-wider">{title}</h3>
        <p className="text-2xl font-display font-bold text-slate-900 mt-1">{value}</p>
      </CardContent>
    </Card>
  );
}
