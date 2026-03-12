import React, { useState, useEffect, useRef } from "react";
import { Search, LayoutList, LayoutGrid, Kanban, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

export type ViewMode = "list" | "grid" | "kanban";

export interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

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
  extraActions?: React.ReactNode;
  activeFilters?: ActiveFilterChip[];
  onClearAllFilters?: () => void;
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
  extraActions,
  activeFilters = [],
  onClearAllFilters,
}: FilterBarProps) {
  const [localSearch, setLocalSearch] = useState(searchValue);
  const debouncedSearch = useDebounce(localSearch, 280);
  const isMobile = useIsMobile();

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
    ...(isMobile ? [] : [{ key: "kanban" as ViewMode, icon: Kanban, label: "Kanban" }]),
  ];

  const hasActiveFilters = activeFilters.length > 0;

  return (
    <div className="border-b border-border shrink-0">
      <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/70 pointer-events-none" />
            <input
              type="search"
              placeholder={searchPlaceholder}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full h-8 md:h-7 pl-8 pr-3 text-[13px] bg-transparent border-0 focus:outline-none placeholder:text-muted-foreground/50 text-foreground"
            />
          </div>

          {filterSlot && (
            <>
              <div className="hidden sm:block w-px h-4 bg-border shrink-0" />
              <div className="flex items-center gap-1.5 flex-wrap">
                {filterSlot}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {extraActions}

          {typeof recordCount === "number" && (
            <span className="hidden sm:inline text-[12px] text-muted-foreground/70 tabular-nums whitespace-nowrap">
              {recordCount.toLocaleString()} {recordCount === 1 ? "record" : "records"}
            </span>
          )}

          {showViewToggle && enabledViews.length > 1 && (
            <>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-0.5">
                {viewButtons
                  .filter((v) => enabledViews.includes(v.key))
                  .map((v) => {
                    const Icon = v.icon;
                    const isActive = activeView === v.key;
                    return (
                      <button
                        key={v.key}
                        title={v.label}
                        className={`h-7 w-7 md:h-6 md:w-6 flex items-center justify-center rounded transition-colors min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 ${
                          isActive
                            ? "bg-foreground/8 text-foreground"
                            : "text-muted-foreground/60 hover:text-foreground hover:bg-foreground/5"
                        }`}
                        onClick={() => onViewChange(v.key)}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
              </div>
            </>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="px-4 pb-2 flex items-center gap-1.5 flex-wrap">
          <SlidersHorizontal className="w-3 h-3 text-muted-foreground/50 shrink-0" />
          {activeFilters.map((chip) => (
            <button
              key={chip.key}
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1 h-6 md:h-5 text-[11px] font-medium px-1.5 rounded bg-primary/8 text-primary border border-primary/20 hover:bg-primary/12 transition-colors min-h-[44px] md:min-h-0"
            >
              {chip.label}
              <X className="w-2.5 h-2.5 opacity-60" />
            </button>
          ))}
          {onClearAllFilters && activeFilters.length > 1 && (
            <button
              onClick={onClearAllFilters}
              className="text-[11px] text-muted-foreground/70 hover:text-muted-foreground underline-offset-2 hover:underline ml-0.5 min-h-[44px] md:min-h-0"
            >
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
