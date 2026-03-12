import React, { useState } from "react";
import {
  Building2, Users, UserRound, Activity, TrendingUp, TrendingDown,
  ShoppingCart, Package, Calculator, UserCheck, BarChart3, Factory,
  Megaphone, Clock, ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetDashboardStats, useListContacts } from "@workspace/api-client-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Line, ComposedChart, Legend,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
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
  { name: "Contacts", icon: Building2, href: "/contacts", description: "Customers & suppliers" },
  { name: "Sales", icon: ShoppingCart, href: "#", description: "Orders & invoices" },
  { name: "Purchases", icon: Package, href: "#", description: "Purchase orders" },
  { name: "Inventory", icon: Factory, href: "#", description: "Stock management" },
  { name: "Accounting", icon: Calculator, href: "#", description: "Ledger & reports" },
  { name: "HR", icon: UserCheck, href: "#", description: "Employees & payroll" },
  { name: "CRM", icon: Megaphone, href: "#", description: "Leads & pipeline" },
  { name: "Reports", icon: BarChart3, href: "#", description: "Analytics" },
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
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  const d = stats || { totalContacts: 0, totalCustomers: 0, totalSuppliers: 0, totalUsers: 0, activeUsers: 0 };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">Good morning</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Here's what's happening with FasterP ERP today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Customers"
          value={d.totalCustomers}
          trend="+12%"
          trendUp
          detail="vs last month"
        />
        <KPICard
          label="Total Suppliers"
          value={d.totalSuppliers}
          trend="+4%"
          trendUp
          detail="vs last month"
        />
        <KPICard
          label="System Users"
          value={d.totalUsers}
          trend="No change"
          trendUp
          detail="since last month"
        />
        <KPICard
          label="Active Users"
          value={`${d.activeUsers}/${d.totalUsers}`}
          trend="83%"
          trendUp
          detail="activity rate"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border shadow-none">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-medium">Financial Overview</CardTitle>
              <CardDescription className="text-sm">Revenue vs costs over time</CardDescription>
            </div>
            <div className="flex bg-muted p-0.5 rounded-md">
              {(["week", "month", "quarter"] as Period[]).map((p) => (
                <button
                  key={p}
                  className={`h-7 px-3 text-xs rounded font-medium transition-colors ${
                    period === p
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setPeriod(p)}
                >
                  {p === "week" ? "Week" : p === "month" ? "Month" : "Quarter"}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(92% 0.005 260)" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "oklch(55% 0.01 260)", fontSize: 12 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "oklch(55% 0.01 260)", fontSize: 12 }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    cursor={{ fill: "oklch(97% 0.005 260)" }}
                    contentStyle={{
                      borderRadius: "6px",
                      border: "1px solid oklch(91% 0.01 260)",
                      boxShadow: "0 2px 8px -2px rgba(0,0,0,0.08)",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="revenue" fill="var(--primary)" radius={[3, 3, 0, 0]} maxBarSize={32} name="Revenue" />
                  <Bar dataKey="costs" fill="oklch(80% 0.01 260)" radius={[3, 3, 0, 0]} maxBarSize={32} name="Costs" />
                  <Line type="monotone" dataKey="profit" stroke="oklch(65% 0.19 145)" strokeWidth={1.5} dot={false} name="Profit" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-none flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Recent Contacts</CardTitle>
            <CardDescription>Latest additions to your directory</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            <div className="divide-y divide-border">
              {recentContacts.map((contact: any, i: number) => (
                <div key={contact.id || i} className="flex items-center gap-3 px-6 py-3 hover:bg-muted/30 transition-colors">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary/8 text-primary font-medium text-xs">
                      {contact.companyName
                        ? contact.companyName.substring(0, 2).toUpperCase()
                        : (contact.firstName?.[0] || "C")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {contact.companyName || `${contact.firstName} ${contact.lastName}`}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{contact.type}</p>
                  </div>
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                    contact.status === "active"
                      ? "bg-emerald-50 text-emerald-700"
                      : contact.status === "blocked"
                      ? "bg-red-50 text-red-700"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    {contact.status}
                  </span>
                </div>
              ))}
              {recentContacts.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-muted-foreground">No contacts yet.</div>
              )}
            </div>
            <div className="px-6 py-3 border-t border-border">
              <Button asChild variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground justify-between h-8 font-normal">
                <Link href="/contacts">
                  View all contacts
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
            <CardDescription>Latest events in your system</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {[
                { text: "New customer added: Entreprise ABC", time: "2 hours ago", icon: Building2 },
                { text: "Company settings updated by Admin", time: "5 hours ago", icon: UserRound },
                { text: "3 new currencies configured", time: "1 day ago", icon: Activity },
                { text: "New user invited: khalid.mansouri", time: "2 days ago", icon: Users },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 px-6 py-3.5">
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{item.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Modules</CardTitle>
            <CardDescription>Quick access</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-2 divide-x divide-y divide-border border-t border-border">
              {moduleShortcuts.map((mod) => (
                <Link key={mod.name} href={mod.href}>
                  <div className="flex flex-col gap-1.5 p-4 hover:bg-muted/40 transition-colors cursor-pointer group">
                    <mod.icon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span className="text-sm font-medium text-foreground">{mod.name}</span>
                    <span className="text-xs text-muted-foreground leading-tight">{mod.description}</span>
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

interface KPICardProps {
  label: string;
  value: string | number;
  trend: string;
  trendUp: boolean;
  detail?: string;
}

function KPICard({ label, value, trend, trendUp, detail }: KPICardProps) {
  return (
    <Card className="border-border shadow-none">
      <CardContent className="p-6">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-3xl font-semibold text-foreground mt-1.5 tabular-nums">{value}</p>
        <div className="flex items-center gap-1.5 mt-2">
          {trendUp
            ? <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            : <TrendingDown className="w-3.5 h-3.5 text-red-500 shrink-0" />
          }
          <span className={`text-xs font-medium ${trendUp ? "text-emerald-700" : "text-red-600"}`}>
            {trend}
          </span>
          {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
