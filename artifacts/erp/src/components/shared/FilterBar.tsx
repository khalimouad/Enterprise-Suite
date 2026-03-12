import React, { useState, useEffect, useRef } from "react";
import { Search, LayoutList, LayoutGrid, Kanban } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export type ViewMode = "list" | "grid" | "kanban";

export interface FilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterSlot?: React.ReactNode;
  recordCount?: number;
  activeView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  showViewToggle?: boolean;
  enabledViews?: ViewMode[];
}

function useDebounce(value: string, delay: number): string {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filterSlot,
  recordCount,
  activeView,
  onViewChange,
  showViewToggle = true,
  enabledViews = ["list", "grid", "kanban"],
}: FilterBarProps) {
  const [localSearch, setLocalSearch] = useState(searchValue);
  const debouncedSearch = useDebounce(localSearch, 300);

  const onSearchChangeRef = useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;

  useEffect(() => {
    onSearchChangeRef.current(debouncedSearch);
  }, [debouncedSearch]);

  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  const viewButtons: { key: ViewMode; icon: React.ElementType; label: string }[] = [
    { key: "list", icon: LayoutList, label: "List" },
    { key: "grid", icon: LayoutGrid, label: "Grid" },
    { key: "kanban", icon: Kanban, label: "Kanban" },
  ];

  return (
    <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4 bg-muted/30 shrink-0">
      <div className="flex items-center gap-3 flex-1 min-w-[240px]">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 bg-background"
            type="search"
          />
        </div>
        {filterSlot}
      </div>

      <div className="flex items-center gap-3">
        {typeof recordCount === "number" && (
          <Badge variant="secondary" className="font-normal text-sm px-2.5">
            {recordCount} {recordCount === 1 ? "record" : "records"}
          </Badge>
        )}

        {showViewToggle && enabledViews.length > 1 && (
          <div className="flex bg-muted p-1 rounded-lg border border-border/60">
            {viewButtons
              .filter((v) => enabledViews.includes(v.key))
              .map((v) => {
                const Icon = v.icon;
                const isActive = activeView === v.key;
                return (
                  <Button
                    key={v.key}
                    variant="ghost"
                    size="sm"
                    className={`px-3 py-1 h-8 rounded-md ${
                      isActive
                        ? "bg-background shadow-sm text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => onViewChange(v.key)}
                  >
                    <Icon className="w-4 h-4 mr-1.5" />
                    <span className="hidden sm:inline">{v.label}</span>
                  </Button>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
