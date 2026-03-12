import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useListContacts, useListUsers } from "@workspace/api-client-react";

interface MobileSearchProps {
  open: boolean;
  onClose: () => void;
}

export function MobileSearch({ open, onClose }: MobileSearchProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [, setLocation] = useLocation();
  const { data: contactsResponse } = useListContacts({}, { query: { enabled: open && query.length > 1 } });
  const { data: usersResponse } = useListUsers({}, { query: { enabled: open && query.length > 1 } });

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const contacts = contactsResponse?.data || [];
  const users = usersResponse?.data || [];

  const lq = query.toLowerCase();

  const filteredContacts = query.length > 1
    ? contacts.filter((c) => {
        const name = c.companyName || `${c.firstName ?? ""} ${c.lastName ?? ""}`;
        return name.toLowerCase().includes(lq);
      }).slice(0, 5)
    : [];
  const filteredUsers = query.length > 1
    ? users.filter((u) => (u.fullName || u.email || "").toLowerCase().includes(lq)).slice(0, 5)
    : [];

  const handleNavigate = (href: string) => {
    setLocation(href);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 bg-background flex flex-col"
        >
          <div className="flex items-center gap-2 px-3 h-14 border-b border-border shrink-0">
            <button onClick={onClose} className="min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                ref={inputRef}
                type="search"
                placeholder="Search anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-3 text-sm bg-muted/50 rounded-lg border-0 focus:outline-none placeholder:text-muted-foreground/50"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {query.length > 1 && filteredContacts.length === 0 && filteredUsers.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Search className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">No results for "{query}"</p>
              </div>
            )}

            {filteredContacts.length > 0 && (
              <div className="py-2">
                <p className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contacts</p>
                {filteredContacts.map((c) => {
                  const displayName = c.companyName || `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim();
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleNavigate("/contacts")}
                      className="w-full text-left px-4 py-3 min-h-[44px] flex items-center gap-3 hover:bg-muted/50 active:bg-muted transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold shrink-0">
                        {displayName.charAt(0) || "?"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{displayName}</p>
                        {c.email && <p className="text-xs text-muted-foreground truncate">{c.email}</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {filteredUsers.length > 0 && (
              <div className="py-2">
                <p className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Users</p>
                {filteredUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => handleNavigate("/users")}
                    className="w-full text-left px-4 py-3 min-h-[44px] flex items-center gap-3 hover:bg-muted/50 active:bg-muted transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold shrink-0">
                      {(u.fullName || u.email || "?").charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{u.fullName || u.email}</p>
                      {u.email && <p className="text-xs text-muted-foreground truncate">{u.email}</p>}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {query.length <= 1 && (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Search className="w-10 h-10 mb-3 opacity-20" />
                <p className="text-sm">Type to search contacts, users, and more</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
