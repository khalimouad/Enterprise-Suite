import React from "react";
import { 
  Building2, 
  Users, 
  UserCheck, 
  TrendingUp,
  ArrowUpRight,
  Activity,
  UserRound
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

const chartData = [
  { name: 'Jan', revenue: 4000, costs: 2400 },
  { name: 'Feb', revenue: 3000, costs: 1398 },
  { name: 'Mar', revenue: 2000, costs: 9800 },
  { name: 'Apr', revenue: 2780, costs: 3908 },
  { name: 'May', revenue: 1890, costs: 4800 },
  { name: 'Jun', revenue: 2390, costs: 3800 },
  { name: 'Jul', revenue: 3490, costs: 4300 },
];

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold text-slate-900">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  // Fallback data if API returns empty
  const d = stats || {
    totalContacts: 145,
    totalCustomers: 98,
    totalSuppliers: 47,
    totalUsers: 12,
    activeUsers: 10,
    recentContacts: []
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Overview</h1>
          <p className="text-slate-500 mt-1">Welcome back. Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="bg-white">Download Report</Button>
          <Button className="shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4 mr-2" />
            New Contact
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Total Customers" 
          value={d.totalCustomers.toString()} 
          icon={Users} 
          trend="+12%" 
          trendUp={true} 
          color="bg-blue-50 text-blue-600" 
        />
        <KPICard 
          title="Total Suppliers" 
          value={d.totalSuppliers.toString()} 
          icon={Building2} 
          trend="+4%" 
          trendUp={true} 
          color="bg-indigo-50 text-indigo-600" 
        />
        <KPICard 
          title="System Users" 
          value={d.totalUsers.toString()} 
          icon={UserRound} 
          trend="+0%" 
          trendUp={true} 
          color="bg-slate-100 text-slate-600" 
        />
        <KPICard 
          title="Active Users" 
          value={d.activeUsers.toString()} 
          icon={Activity} 
          trend="83% Rate" 
          trendUp={true} 
          color="bg-emerald-50 text-emerald-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Financial Overview</CardTitle>
            <CardDescription>Revenue vs Costs over the last 7 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="costs" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="shadow-sm border-slate-200 flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Recent Contacts</CardTitle>
            <CardDescription>Latest additions to your network</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <div className="space-y-4">
              {d.recentContacts?.slice(0, 5).map((contact: Record<string, string>, i: number) => (
                <div key={contact.id || i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-medium">
                      {contact.companyName ? contact.companyName.substring(0, 2).toUpperCase() : (contact.firstName?.[0] || 'C')}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{contact.companyName || `${contact.firstName} ${contact.lastName}`}</p>
                      <p className="text-xs text-slate-500">{contact.type}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={
                    contact.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    contact.status === 'inactive' ? 'bg-slate-50 text-slate-600 border-slate-200' :
                    'bg-red-50 text-red-700 border-red-200'
                  }>
                    {contact.status}
                  </Badge>
                </div>
              ))}
              {(!d.recentContacts || d.recentContacts.length === 0) && (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No recent contacts found.
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100">
              <Button asChild variant="ghost" className="w-full text-primary hover:text-primary/90 hover:bg-primary/5">
                <Link href="/contacts">View all contacts</Link>
              </Button>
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
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className={`flex items-center text-sm font-medium ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
            {trend}
            <ArrowUpRight className={`w-4 h-4 ml-1 ${!trendUp && 'rotate-90'}`} />
          </div>
        </div>
        <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
        <p className="text-3xl font-display font-bold text-slate-900 mt-1">{value}</p>
      </CardContent>
    </Card>
  );
}
