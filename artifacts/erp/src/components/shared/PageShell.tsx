import React, { useState, useEffect, useCallback, useMemo } from "react";
import { PageHeader, type Breadcrumb } from "./PageHeader";
import { FilterBar, type ViewMode, type ActiveFilterChip } from "./FilterBar";
import { ListView, type ListColumn, type SortDirection, type RowAction } from "./ListView";
import { GridView } from "./GridView";
import { KanbanView, type KanbanLane } from "./KanbanView";
import { AnimatePresence, motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { FAB } from "@/components/layout/FAB";

function getStoredView(moduleKey: string, fallback: ViewMode): ViewMode {
  try {
    const stored = localStorage.getItem(`view-mode-${moduleKey}`);
    if (stored === "list" || stored === "grid" || stored === "kanban") return stored;
  } catch {}
  return fallback;
}

function storeView(moduleKey: string, view: ViewMode) {
  try {
    localStorage.setItem(`view-mode-${moduleKey}`, view);
  } catch {}
}

export interface PageShellProps<T extends { id: string | number }> {
  moduleKey: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  icon?: React.ElementType;
  actions?: React.ReactNode;

  searchPlaceholder?: string;
  filterSlot?: React.ReactNode;
  activeFilters?: ActiveFilterChip[];
  onClearAllFilters?: () => void;
  extraActions?: React.ReactNode;

  data: T[];
  loading?: boolean;
  recordCount?: number;

  columns?: ListColumn<T>[];
  sortField?: string;
  sortDirection?: SortDirection;
  onSort?: (field: string, direction: SortDirection) => void;
  onRowAction?: (action: RowAction, item: T) => void;
  onRowClick?: (item: T) => void;
  selectable?: boolean;
  selectedIds?: Set<string | number>;
  onSelectionChange?: (ids: Set<string | number>) => void;

  renderCard?: (item: T) => React.ReactNode;

  lanes?: KanbanLane<T>[];
  onKanbanDragEnd?: (itemId: string | number, fromLane: string, toLane: string) => void;

  emptyIcon?: React.ElementType;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyCta?: React.ReactNode;

  defaultView?: ViewMode;
  enabledViews?: ViewMode[];

  onSearchChange?: (value: string) => void;
  searchValue?: string;

  onAdd?: () => void;
}

export function PageShell<T extends { id: string | number }>({
  moduleKey,
  title,
  subtitle,
  breadcrumbs,
  icon,
  actions,
  searchPlaceholder,
  filterSlot,
  activeFilters,
  onClearAllFilters,
  extraActions,
  data,
  loading = false,
  recordCount,
  columns,
  sortField,
  sortDirection,
  onSort,
  onRowAction,
  onRowClick,
  selectable,
  selectedIds,
  onSelectionChange,
  renderCard,
  lanes,
  onKanbanDragEnd,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  emptyCta,
  defaultView = "list",
  enabledViews = ["list", "grid", "kanban"],
  onSearchChange,
  searchValue: controlledSearchValue,
  onAdd,
}: PageShellProps<T>) {
  const isMobile = useIsMobile();

  const mobileEnabledViews = useMemo(() => {
    if (!isMobile) return enabledViews;
    return enabledViews.filter((v) => v !== "kanban");
  }, [enabledViews, isMobile]);

  const mobileDefaultView = useMemo(() => {
    if (!isMobile) return defaultView;
    const hasStored = (() => {
      try {
        const stored = localStorage.getItem(`view-mode-${moduleKey}`);
        return stored === "list" || stored === "grid";
      } catch { return false; }
    })();
    if (hasStored) return defaultView;
    return "grid";
  }, [isMobile, defaultView, moduleKey]);

  const resolvedViews = useMemo(() => {
    const views = isMobile ? mobileEnabledViews : enabledViews;
    const available = views.filter((v) => {
      if (v === "list" && columns) return true;
      if (v === "grid" && renderCard) return true;
      if (v === "kanban" && lanes && renderCard) return true;
      return false;
    });
    return available.length > 0 ? available : views;
  }, [isMobile, mobileEnabledViews, enabledViews, !!columns, !!renderCard, !!lanes]);

  const [activeView, setActiveView] = useState<ViewMode>(() => {
    const stored = getStoredView(moduleKey, mobileDefaultView);
    return resolvedViews.includes(stored) ? stored : resolvedViews[0] || mobileDefaultView;
  });
  const [internalSearch, setInternalSearch] = useState("");

  useEffect(() => {
    if (!resolvedViews.includes(activeView)) {
      setActiveView(resolvedViews[0] || mobileDefaultView);
    }
  }, [resolvedViews, activeView, mobileDefaultView]);

  const searchValue = controlledSearchValue ?? internalSearch;
  const handleSearchChange = useCallback(
    (v: string) => {
      if (onSearchChange) onSearchChange(v);
      else setInternalSearch(v);
    },
    [onSearchChange]
  );

  const handleViewChange = (view: ViewMode) => {
    setActiveView(view);
    storeView(moduleKey, view);
  };

  const count = typeof recordCount === "number" ? recordCount : data.length;

  return (
    <div className="h-full flex flex-col gap-0 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <PageHeader
          title={title}
          subtitle={subtitle}
          breadcrumbs={breadcrumbs}
          icon={icon}
        />
        {actions && (
          <div className="flex items-center gap-2 shrink-0 hidden md:flex">
            {actions}
          </div>
        )}
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden flex flex-col flex-1 min-h-0 shadow-sm">
        <FilterBar
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          searchPlaceholder={searchPlaceholder}
          filterSlot={filterSlot}
          recordCount={count}
          activeView={activeView}
          onViewChange={handleViewChange}
          enabledViews={resolvedViews}
          extraActions={extraActions}
          activeFilters={activeFilters}
          onClearAllFilters={onClearAllFilters}
        />

        <div className="flex-1 overflow-hidden flex flex-col relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="h-full flex flex-col"
            >
              {activeView === "list" && columns && (
                <ListView
                  columns={columns}
                  data={data}
                  loading={loading}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={onSort}
                  onRowAction={onRowAction}
                  onRowClick={onRowClick}
                  selectable={selectable}
                  selectedIds={selectedIds}
                  onSelectionChange={onSelectionChange}
                  emptyIcon={emptyIcon}
                  emptyTitle={emptyTitle}
                  emptyDescription={emptyDescription}
                  emptyCta={emptyCta}
                />
              )}
              {activeView === "grid" && renderCard && (
                <GridView
                  data={data}
                  loading={loading}
                  renderCard={renderCard}
                  emptyIcon={emptyIcon}
                  emptyTitle={emptyTitle}
                  emptyDescription={emptyDescription}
                  emptyCta={emptyCta}
                />
              )}
              {activeView === "kanban" && lanes && renderCard && (
                <KanbanView
                  lanes={lanes}
                  renderCard={renderCard}
                  onCardDragEnd={onKanbanDragEnd}
                  loading={loading}
                  emptyIcon={emptyIcon}
                  emptyTitle={emptyTitle}
                  emptyDescription={emptyDescription}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {!loading && data.length > 0 && (
          <div className="border-t border-border bg-muted/20 px-4 py-2 flex items-center justify-between shrink-0">
            <span className="text-[12px] text-muted-foreground/70">
              {selectedIds && selectedIds.size > 0
                ? <><span className="text-primary font-medium">{selectedIds.size}</span> selected of {count} records</>
                : <>{count.toLocaleString()} {count === 1 ? "record" : "records"}</>
              }
            </span>
            <span className="text-[12px] text-muted-foreground/50 hidden sm:inline">
              Showing all {count.toLocaleString()} records
            </span>
          </div>
        )}
      </div>

      {isMobile && onAdd && (
        <AnimatePresence>
          <FAB onClick={onAdd} />
        </AnimatePresence>
      )}
    </div>
  );
}
