import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Users, Building2, Settings, Bell, Search, ChevronDown,
  LogOut, Building, Shield, Blocks, Globe, MapPin, Receipt, CreditCard,
  Scale, Tags, FileText, Map, ChevronRight, ShoppingCart, Package,
  Calculator, UserCheck, Megaphone, BarChart3, Box, UsersRound, Menu, X,
} from "lucide-react";
import {
  SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarMenu,
  SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter,
  SidebarTrigger, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { CommandPalette } from "./CommandPalette";
import { MobileTabBar } from "./MobileTabBar";
import { MobileSearch } from "./MobileSearch";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

const coreModules = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Contacts", href: "/contacts", icon: Building2 },
  { name: "Users & Roles", href: "/users", icon: Users },
];

const businessModules = [
  { name: "Sales", href: "/sales", icon: ShoppingCart },
  { name: "Purchases", href: "/purchases", icon: Package },
  { name: "Products", href: "/products", icon: Box },
  { name: "Accounting", href: "#", icon: Calculator, soon: true },
  { name: "HR & Employees", href: "/hr", icon: UsersRound },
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

function getPageTitle(location: string): string {
  if (location === "/") return "Dashboard";
  if (location.startsWith("/contacts")) return "Contacts";
  if (location.startsWith("/users")) return "Users & Roles";
  if (location.startsWith("/sales")) return "Sales";
  if (location.startsWith("/purchases")) return "Purchases";
  if (location.startsWith("/products")) return "Products";
  if (location.startsWith("/hr")) return "HR & Employees";
  if (location.startsWith("/settings")) return "Settings";
  return "FasterP ERP";
}

const DRAWER_WIDTH = 280;
const EDGE_ZONE = 20;
const SNAP_THRESHOLD = 0.4;

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const isMobile = useIsMobile();
  const dragControls = useDragControls();
  const edgeZoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [mobileOpen]);

  const handleEdgePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.clientX <= EDGE_ZONE && !mobileOpen) {
      dragControls.start(e);
    }
  }, [mobileOpen, dragControls]);

  const handleDrawerDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const shouldClose = info.offset.x < -(DRAWER_WIDTH * SNAP_THRESHOLD) || info.velocity.x < -500;
    if (mobileOpen && shouldClose) {
      setMobileOpen(false);
    } else if (!mobileOpen && (info.offset.x > DRAWER_WIDTH * SNAP_THRESHOLD || info.velocity.x > 500)) {
      setMobileOpen(true);
    } else if (mobileOpen) {
      setMobileOpen(true);
    } else {
      setMobileOpen(false);
    }
  }, [mobileOpen]);

  const isCurrent = (href: string) => {
    if (href === "/" && location !== "/") return false;
    if (href === "#") return false;
    return location.startsWith(href) && (href !== "/settings" || location === "/settings");
  };

  const isSettingsActive = location.startsWith("/settings");
  const [settingsOpen, setSettingsOpen] = useState(isSettingsActive);

  useEffect(() => {
    if (isSettingsActive) setSettingsOpen(true);
  }, [isSettingsActive]);

  const style = {
    "--sidebar-width": "15.5rem",
    "--sidebar-width-icon": "3.5rem",
  } as React.CSSProperties;

  const NavItem = ({ item, compact = false }: { item: typeof coreModules[0] & { soon?: boolean }; compact?: boolean }) => {
    const current = isCurrent(item.href);
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip={item.name}
          isActive={current}
          className={`h-8 rounded-md transition-all duration-100 group/nav ${
            current
              ? "!bg-white/14 !text-white font-medium"
              : "!text-white/55 hover:!text-white/90 hover:!bg-white/7 font-normal"
          } ${item.soon ? "opacity-50 pointer-events-none" : ""}`}
        >
          <Link href={item.href}>
            {current && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-primary rounded-r-full" />}
            <item.icon className="w-4 h-4 shrink-0" strokeWidth={current ? 2 : 1.75} />
            <span className="text-[13px]">{item.name}</span>
            {item.soon && <span className="ml-auto text-[9px] font-medium text-white/30 bg-white/8 px-1 rounded">SOON</span>}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  const MobileNavItem = ({ item }: { item: typeof coreModules[0] & { soon?: boolean } }) => {
    const current = isCurrent(item.href);
    return (
      <Link href={item.href}>
        <span className={`flex items-center gap-3 h-12 px-3 rounded-lg text-[14px] transition-all relative ${
          current ? "bg-primary/15 text-white font-medium" : "text-white/55 hover:text-white/90 hover:bg-white/7"
        } ${item.soon ? "opacity-50 pointer-events-none" : ""}`}>
          <item.icon className="w-5 h-5 shrink-0" strokeWidth={current ? 2 : 1.75} />
          {item.name}
          {item.soon && <span className="ml-auto text-[9px] font-medium text-white/30 bg-white/8 px-1.5 py-0.5 rounded">SOON</span>}
        </span>
      </Link>
    );
  };

  return (
    <SidebarProvider style={style}>
      <div
        className="flex h-screen w-full overflow-hidden bg-muted/20"
      >
        {isMobile && !mobileOpen && (
          <div
            ref={edgeZoneRef}
            className="fixed inset-y-0 left-0 z-30 touch-none"
            style={{ width: EDGE_ZONE }}
            onPointerDown={handleEdgePointerDown}
          />
        )}
        <Sidebar variant="sidebar" collapsible="icon" className="[&>div]:!bg-[var(--sidebar-bg)] border-0 shadow-xl shadow-black/20 hidden md:flex">
          <SidebarHeader className="h-13 flex items-center justify-start px-3.5 border-b border-white/8 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-white text-[11px] font-bold shrink-0 shadow-sm">
                FE
              </div>
              <div className="group-data-[collapsible=icon]:hidden">
                <p className="text-[13px] font-semibold text-white leading-none tracking-tight">FasterP ERP</p>
                <p className="text-[10px] text-white/35 mt-0.5">Enterprise Edition</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="py-2 overflow-y-auto overflow-x-hidden">
            <SidebarGroup className="px-2">
              <SidebarMenu className="gap-0.5">
                {coreModules.map((item) => <NavItem key={item.name} item={item} />)}
              </SidebarMenu>
            </SidebarGroup>

            <div className="mx-3 my-2 border-t border-white/8" />

            <SidebarGroup className="px-2">
              <SidebarGroupLabel className="text-[10px] font-semibold uppercase tracking-widest text-white/25 px-1.5 mb-1 group-data-[collapsible=icon]:hidden">
                Business
              </SidebarGroupLabel>
              <SidebarMenu className="gap-0.5">
                {businessModules.map((item) => <NavItem key={item.name} item={item} />)}
              </SidebarMenu>
            </SidebarGroup>

            <div className="mx-3 my-2 border-t border-white/8" />

            <SidebarGroup className="px-2">
              <SidebarMenu>
                <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen} className="group/collapsible">
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        tooltip="Settings"
                        isActive={isSettingsActive}
                        className={`h-8 rounded-md transition-all duration-100 relative ${
                          isSettingsActive
                            ? "!bg-white/14 !text-white font-medium"
                            : "!text-white/55 hover:!text-white/90 hover:!bg-white/7"
                        }`}
                      >
                        {isSettingsActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-primary rounded-r-full" />}
                        <Settings className="w-4 h-4 shrink-0" strokeWidth={isSettingsActive ? 2 : 1.75} />
                        <span className="text-[13px]">Settings</span>
                        <ChevronRight className="ml-auto w-3.5 h-3.5 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 opacity-40" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div className="ml-2 mt-1 border-l border-white/10 pl-3 space-y-3 pb-1">
                        {settingsGroups.map((group, idx) => (
                          <div key={idx}>
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/22 px-1.5 py-1">
                              {group.label}
                            </p>
                            <SidebarMenuSub className="gap-0 pr-0">
                              {group.items.map((item) => {
                                const active = location === item.href;
                                return (
                                  <SidebarMenuSubItem key={item.name}>
                                    <SidebarMenuSubButton
                                      asChild
                                      isActive={active}
                                      className={`h-7 text-[12px] rounded transition-all ${
                                        active
                                          ? "!bg-white/12 !text-white font-medium"
                                          : "!text-white/45 hover:!text-white/80 hover:!bg-white/6"
                                      }`}
                                    >
                                      <Link href={item.href}>
                                        <item.icon className="w-3.5 h-3.5 mr-1.5 shrink-0 opacity-70" />
                                        {item.name}
                                      </Link>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                );
                              })}
                            </SidebarMenuSub>
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-white/8 p-3 group-data-[collapsible=icon]:hidden shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-full flex items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-white/7 transition-colors group">
                  <Avatar className="h-7 w-7 shrink-0">
                    <AvatarFallback className="bg-primary/25 text-white text-[11px] font-semibold">AD</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-[12px] font-medium text-white truncate leading-none">Admin User</p>
                    <p className="text-[10px] text-white/38 mt-0.5 truncate">admin@fasterp.com</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-white/30 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-52 mb-1">
                <DropdownMenuLabel className="font-normal py-2">
                  <p className="text-xs font-medium">Admin User</p>
                  <p className="text-xs text-muted-foreground">admin@fasterp.com</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-xs">Profile Settings</DropdownMenuItem>
                <DropdownMenuItem className="text-xs">
                  Keyboard Shortcuts
                  <kbd className="ml-auto text-[10px] font-mono bg-muted px-1 rounded">⌘K</kbd>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-xs text-destructive focus:text-destructive focus:bg-destructive/5">
                  <LogOut className="w-3.5 h-3.5 mr-2" />Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>

        <AnimatePresence>
          {mobileOpen && isMobile && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black md:hidden"
              onClick={() => setMobileOpen(false)}
            />
          )}
        </AnimatePresence>

        {isMobile && (
          <motion.div
            className="fixed inset-y-0 left-0 z-50 bg-[var(--sidebar-bg)] shadow-2xl md:hidden flex flex-col touch-pan-y"
            style={{ width: DRAWER_WIDTH }}
            drag="x"
            dragControls={dragControls}
            dragListener={mobileOpen}
            dragConstraints={{ left: -DRAWER_WIDTH, right: 0 }}
            dragElastic={0}
            onDragEnd={handleDrawerDragEnd}
            animate={{ x: mobileOpen ? 0 : -DRAWER_WIDTH }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
          >
            <div className="px-4 pt-5 pb-3 border-b border-white/8 shrink-0">
              <div className="flex items-center gap-3 mb-1">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="bg-primary/25 text-white text-sm font-semibold">AD</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold text-white truncate leading-tight">Admin User</p>
                  <p className="text-[11px] text-white/40 mt-0.5 truncate">admin@fasterp.com</p>
                </div>
                <button onClick={() => setMobileOpen(false)} className="text-white/50 hover:text-white min-h-[44px] min-w-[44px] flex items-center justify-center">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
              {coreModules.map((item) => (
                <MobileNavItem key={item.name} item={item} />
              ))}

              <div className="mx-1 my-3 border-t border-white/8" />
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/25 px-3 py-1.5">Business</p>
              {businessModules.map((item) => (
                <MobileNavItem key={item.name} item={item} />
              ))}

              <div className="mx-1 my-3 border-t border-white/8" />
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/25 px-3 py-1.5">Settings</p>
              {settingsGroups.map((group) =>
                group.items.map((item) => {
                  const active = location === item.href;
                  const Icon = item.icon;
                  return (
                    <Link key={item.name} href={item.href}>
                      <span className={`flex items-center gap-3 h-12 px-3 pl-6 rounded-lg text-[13px] transition-all ${
                        active ? "bg-primary/15 text-white font-medium" : "text-white/45 hover:text-white/80 hover:bg-white/6"
                      }`}>
                        <Icon className="w-4 h-4 shrink-0 opacity-70" />
                        {item.name}
                      </span>
                    </Link>
                  );
                })
              )}
            </nav>
          </motion.div>
        )}

        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          <header className="h-11 bg-background border-b border-border flex items-center justify-between px-3 sm:px-5 z-20 shrink-0">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <button
                className="md:hidden text-muted-foreground hover:text-foreground min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </button>
              <SidebarTrigger className="text-muted-foreground hover:text-foreground h-7 w-7 hidden md:flex" />

              <h1 className="md:hidden text-sm font-semibold text-foreground truncate">
                {getPageTitle(location)}
              </h1>

              <button
                onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}
                className="max-w-xs w-full relative hidden sm:flex items-center gap-2 h-7 px-2.5 bg-muted/60 border border-border/70 rounded text-sm text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[13px]">Search anything...</span>
                <kbd className="ml-auto pointer-events-none text-[10px] font-mono bg-background border border-border px-1 rounded text-muted-foreground">
                  ⌘K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                className="md:hidden text-muted-foreground hover:text-foreground min-h-[44px] min-w-[44px] flex items-center justify-center"
                onClick={() => setMobileSearchOpen(true)}
              >
                <Search className="w-4.5 h-4.5" />
              </button>

              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground h-7 w-7 md:min-h-[44px] md:min-w-0 min-h-[44px] min-w-[44px]">
                <Bell className="w-4 h-4 md:w-3.5 md:h-3.5" />
                <span className="absolute top-1 right-1 md:top-1 md:right-1 w-1.5 h-1.5 rounded-full bg-destructive" />
              </Button>
              <Separator orientation="vertical" className="h-4 mx-1 hidden md:block" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-1.5 h-7 px-2 text-muted-foreground hover:text-foreground hidden md:flex">
                    <Avatar className="w-5 h-5">
                      <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">AD</AvatarFallback>
                    </Avatar>
                    <span className="text-[13px] hidden sm:block">Admin</span>
                    <ChevronDown className="w-3 h-3 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 mt-1">
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-xs font-medium">Admin User</p>
                    <p className="text-xs text-muted-foreground">admin@fasterp.com</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs">Profile Settings</DropdownMenuItem>
                  <DropdownMenuItem className="text-xs">
                    Keyboard Shortcuts
                    <kbd className="ml-auto text-[10px] font-mono bg-muted px-1 rounded">⌘K</kbd>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs text-destructive focus:text-destructive focus:bg-destructive/5">
                    <LogOut className="w-3.5 h-3.5 mr-2" />Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-4 sm:p-5 lg:p-6 bg-muted/20 md:pb-6" style={{ paddingBottom: isMobile ? "calc(3.5rem + var(--sab, 0px) + 1rem)" : undefined }}>
            {children}
          </main>
        </div>
      </div>

      {isMobile && <MobileTabBar />}
      <MobileSearch open={mobileSearchOpen} onClose={() => setMobileSearchOpen(false)} />
      <CommandPalette />
    </SidebarProvider>
  );
}
