import { Link, useLocation } from "wouter";
import { LayoutDashboard, Building2, ShoppingCart, Package, Settings } from "lucide-react";

const tabs = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, activeColor: "text-primary" },
  { name: "Contacts", href: "/contacts", icon: Building2, activeColor: "text-blue-500" },
  { name: "Sales", href: "/sales", icon: ShoppingCart, activeColor: "text-emerald-500" },
  { name: "Purchases", href: "/purchases", icon: Package, activeColor: "text-amber-500" },
  { name: "Settings", href: "/settings/company", icon: Settings, activeColor: "text-slate-500" },
];

export function MobileTabBar() {
  const [location] = useLocation();

  const isActive = (href: string) => {
    if (href === "/" && location !== "/") return false;
    if (href.startsWith("/settings")) return location.startsWith("/settings");
    return location.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-background/90 backdrop-blur-md border-t border-border" style={{ paddingBottom: "var(--sab, 0px)" }}>
      <div className="flex items-stretch h-14">
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          const Icon = tab.icon;
          return (
            <Link key={tab.name} href={tab.href} className="flex-1">
              <span className={`flex flex-col items-center justify-center h-full gap-0.5 min-h-[44px] transition-colors ${active ? tab.activeColor : "text-muted-foreground"}`}>
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.5} />
                <span className={`text-[10px] leading-none ${active ? "font-semibold" : "font-medium"}`}>{tab.name}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
