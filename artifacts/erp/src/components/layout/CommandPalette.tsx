import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Building2,
  Users,
  LayoutDashboard,
  Settings,
  Globe,
  MapPin,
  Receipt,
  CreditCard,
  Scale,
  Tags,
  FileText,
  Map,
  Shield,
  Blocks,
  Search,
} from "lucide-react";
import { useListContacts, useListUsers } from "@workspace/api-client-react";

const settingsPages = [
  { name: "Company Info", href: "/settings/company", icon: Settings },
  { name: "Roles & Permissions", href: "/settings/roles", icon: Shield },
  { name: "Modules", href: "/settings/modules", icon: Blocks },
  { name: "Currencies", href: "/settings/currencies", icon: Globe },
  { name: "Cities & Regions", href: "/settings/cities", icon: MapPin },
  { name: "Taxes", href: "/settings/taxes", icon: Receipt },
  { name: "Payment Terms", href: "/settings/payment-terms", icon: CreditCard },
  { name: "Units of Measure", href: "/settings/units", icon: Scale },
  { name: "Contact Categories", href: "/settings/categories", icon: Tags },
  { name: "Legal Forms", href: "/settings/legal-forms", icon: FileText },
  { name: "Regions", href: "/settings/regions", icon: Map },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { data: contactsResponse } = useListContacts({}, { query: { enabled: open } });
  const { data: usersResponse } = useListUsers({}, { query: { enabled: open } });

  const contacts = contactsResponse?.data || [];
  const users = usersResponse?.data || [];

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      setLocation(href);
      setOpen(false);
    },
    [setLocation]
  );

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search contacts, users, settings..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => navigate("/")}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </CommandItem>
          <CommandItem onSelect={() => navigate("/contacts")}>
            <Building2 className="mr-2 h-4 w-4" />
            Contacts
          </CommandItem>
          <CommandItem onSelect={() => navigate("/users")}>
            <Users className="mr-2 h-4 w-4" />
            Users & Roles
          </CommandItem>
        </CommandGroup>

        {contacts.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Contacts">
              {contacts.slice(0, 8).map((c) => (
                <CommandItem key={c.id} onSelect={() => navigate("/contacts")}>
                  <Building2 className="mr-2 h-4 w-4 text-blue-500" />
                  {c.companyName || `${c.firstName} ${c.lastName}`}
                  <span className="ml-auto text-xs text-slate-400">{c.type}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {users.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Users">
              {users.slice(0, 5).map((u) => (
                <CommandItem key={u.id} onSelect={() => navigate("/users")}>
                  <Users className="mr-2 h-4 w-4 text-violet-500" />
                  {u.fullName}
                  <span className="ml-auto text-xs text-slate-400">{u.email}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="Settings">
          {settingsPages.map((p) => (
            <CommandItem key={p.href} onSelect={() => navigate(p.href)}>
              <p.icon className="mr-2 h-4 w-4 text-slate-500" />
              {p.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
