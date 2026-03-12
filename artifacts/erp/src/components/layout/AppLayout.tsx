import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Users, Building2, Settings, Bell, Search, ChevronDown, LogOut,
  Building, Shield, Blocks, Globe, MapPin, Receipt, CreditCard, Scale, Tags, FileText, Map,
} from "lucide-react";
import {
  SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarMenu, SidebarMenuItem,
  SidebarMenuButton, SidebarHeader, SidebarFooter, SidebarTrigger, SidebarMenuSub,
  SidebarMenuSubItem, SidebarMenuSubButton, SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { CommandPalette } from "./CommandPalette";

const moduleColors: Record<string, string> = {
  Dashboard: "bg-slate-500",
  Contacts: "bg-blue-500",
  "Users & Roles": "bg-violet-500",
  Sales: "bg-emerald-500",
  Purchases: "bg-amber-500",
  HR: "bg-pink-500",
  Settings: "bg-slate-400",
};

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Contacts", href: "/contacts", icon: Building2 },
  { name: "Users & Roles", href: "/users", icon: Users },
];

const settingsGroups = [
  {
    label: "General",
    items: [{ name: "Company Info", href: "/settings/company", icon: Building }],
  },
  {
    label: "Users & Security",
    items: [
      { name: "Users", href: "/settings/users", icon: Users },
      { name: "Roles & Permissions", href: "/settings/roles", icon: Shield },
    ],
  },
  {
    label: "Modules",
    items: [{ name: "Modules", href: "/settings/modules", icon: Blocks }],
  },
  {
    label: "Datasets",
    items: [
      { name: "Currencies", href: "/settings/currencies", icon: Globe },
      { name: "Cities & Regions", href: "/settings/cities", icon: MapPin },
      { name: "Taxes", href: "/settings/taxes", icon: Receipt },
      { name: "Payment Terms", href: "/settings/payment-terms", icon: CreditCard },
      { name: "Units of Measure", href: "/settings/units", icon: Scale },
      { name: "Contact Categories", href: "/settings/categories", icon: Tags },
      { name: "Legal Forms", href: "/settings/legal-forms", icon: FileText },
      { name: "Regions", href: "/settings/regions", icon: Map },
    ],
  },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isCurrent = (href: string) => {
    if (href === "/" && location !== "/") return false;
    return location.startsWith(href) && (href !== "/settings" || location === "/settings");
  };

  const isSettingsActive = location.startsWith("/settings");
  const [settingsOpen, setSettingsOpen] = useState(isSettingsActive);

  useEffect(() => {
    if (isSettingsActive) {
      setSettingsOpen(true);
    }
  }, [isSettingsActive]);

  const style = {
    "--sidebar-width": "17rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex h-screen w-full bg-slate-50/50">
        <Sidebar variant="sidebar" collapsible="icon" className="[&>div]:!bg-[var(--sidebar-bg)]">
          <SidebarHeader className="h-16 flex items-center justify-start px-4 border-b border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[oklch(30%_0.08_255)] to-transparent pointer-events-none" />
            <div className="flex items-center gap-3 font-display font-bold text-lg tracking-tight text-white z-10">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm shadow-primary/30">
                FE
              </div>
              <span className="group-data-[collapsible=icon]:hidden">FasterP ERP</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="py-4 scroll-smooth">
            <SidebarGroup>
              <SidebarMenu>
                {navigation.map((item) => {
                  const current = isCurrent(item.href);
                  const dotColor = moduleColors[item.name] || "bg-slate-400";
                  return (
                    <SidebarMenuItem key={item.name}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.name}
                        isActive={current}
                        className={`font-medium text-sm transition-all ${current ? "!bg-[var(--sidebar-active-bg)] border-l-2 border-l-primary" : "hover:!bg-[var(--sidebar-hover-bg)]"}`}
                      >
                        <Link href={item.href}>
                          <div className="relative">
                            <item.icon className="w-5 h-5" />
                            <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${dotColor} border border-sidebar-background`} />
                          </div>
                          <span>{item.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup className="mt-4">
              <SidebarGroupLabel className="text-[11px] uppercase tracking-widest text-white/40 font-semibold mb-2 px-4 group-data-[collapsible=icon]:hidden">Configuration</SidebarGroupLabel>
              <SidebarMenu>
                <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen} className="group/collapsible">
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip="Settings" isActive={isSettingsActive} className={`${isSettingsActive ? "!bg-[var(--sidebar-active-bg)] border-l-2 border-l-primary" : "hover:!bg-[var(--sidebar-hover-bg)]"}`}>
                        <div className="relative">
                          <Settings className="w-5 h-5" />
                          <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${moduleColors.Settings} border border-sidebar-background`} />
                        </div>
                        <span>Settings</span>
                        <ChevronDown className="ml-auto w-4 h-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub className="mt-2 space-y-4 pr-0">
                        {settingsGroups.map((group, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="text-[11px] font-semibold text-white/30 px-2 uppercase tracking-widest">
                              {group.label}
                            </div>
                            {group.items.map((item) => {
                              const active = location === item.href;
                              return (
                                <SidebarMenuSubItem key={item.name}>
                                  <SidebarMenuSubButton asChild isActive={active} className={`text-white/70 hover:text-white ${active ? "!bg-[var(--sidebar-active-bg)] text-white" : "hover:!bg-[var(--sidebar-hover-bg)]"}`}>
                                    <Link href={item.href}>
                                      <item.icon className="w-4 h-4 mr-2 opacity-70" />
                                      {item.name}
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </div>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-white/10 group-data-[collapsible=icon]:hidden relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent pointer-events-none" />
            <div className="flex items-center gap-3 z-10 relative">
              <Avatar className="h-10 w-10 border border-white/15 shadow-sm">
                <AvatarFallback className="bg-primary/20 text-primary-foreground font-semibold">AD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col flex-1 overflow-hidden">
                <span className="text-sm font-medium text-white truncate">Admin User</span>
                <span className="text-xs text-white/50 truncate">admin@fasterp.com</span>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1 min-w-0">
          <header className="h-14 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 z-20 shadow-sm shadow-slate-100/50 sticky top-0">
            <div className="flex items-center gap-4 flex-1">
              <SidebarTrigger className="text-slate-500 hover:text-slate-900" />
              <button
                onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}
                className="max-w-md w-full relative hidden sm:flex items-center gap-2 h-9 px-3 bg-slate-50/50 border border-slate-200 rounded-md text-sm text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Search...</span>
                <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-slate-200 bg-white px-1.5 font-mono text-[10px] font-medium text-slate-500">
                  Ctrl K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full h-9 w-9">
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-destructive border-2 border-white" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="pl-2 pr-1 gap-2 border border-slate-200 rounded-full hover:bg-slate-50 h-9">
                    <Avatar className="w-6 h-6">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">AD</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden sm:block text-slate-700">Admin</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 mt-1 rounded-xl shadow-lg border-slate-200">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">Admin User</p>
                      <p className="text-xs leading-none text-muted-foreground">admin@fasterp.com</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer">Profile Settings</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">
                    Keyboard Shortcuts
                    <kbd className="ml-auto text-[10px] font-mono bg-slate-100 px-1 rounded">Ctrl+K</kbd>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive cursor-pointer focus:text-destructive focus:bg-destructive/5">
                    <LogOut className="w-4 h-4 mr-2" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 overflow-auto bg-slate-50 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
      <CommandPalette />
    </SidebarProvider>
  );
}
