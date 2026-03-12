import React, { useState, useEffect, useCallback, useMemo } from "react";
import { PageHeader, type Breadcrumb } from "./PageHeader";
import { FilterBar, type ViewMode } from "./FilterBar";
import { ListView, type ListColumn, type SortDirection } from "./ListView";
import { GridView } from "./GridView";
import { KanbanView, type KanbanLane } from "./KanbanView";
import { AnimatePresence, motion } from "framer-motion";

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

  data: T[];
  loading?: boolean;
  recordCount?: number;

  columns?: ListColumn<T>[];
  sortField?: string;
  sortDirection?: SortDirection;
  onSort?: (field: string, direction: SortDirection) => void;
  onRowAction?: (action: "edit" | "duplicate" | "delete", item: T) => void;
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
  data,
  loading = false,
  recordCount,
  columns,
  sortField,
  sortDirection,
  onSort,
  onRowAction,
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
}: PageShellProps<T>) {
  const resolvedViews = useMemo(() => {
    const available = enabledViews.filter((v) => {
      if (v === "list" && columns) return true;
      if (v === "grid" && renderCard) return true;
      if (v === "kanban" && lanes && renderCard) return true;
      return false;
    });
    return available.length > 0 ? available : enabledViews;
  }, [enabledViews, !!columns, !!renderCard, !!lanes]);

  const [activeView, setActiveView] = useState<ViewMode>(() => {
    const stored = getStoredView(moduleKey, defaultView);
    return resolvedViews.includes(stored) ? stored : resolvedViews[0] || defaultView;
  });
  const [internalSearch, setInternalSearch] = useState("");

  useEffect(() => {
    if (!resolvedViews.includes(activeView)) {
      setActiveView(resolvedViews[0] || defaultView);
    }
  }, [resolvedViews, activeView, defaultView]);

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
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
        actions={actions}
        icon={icon}
      />

      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden flex flex-col flex-1 min-h-0">
        <FilterBar
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          searchPlaceholder={searchPlaceholder}
          filterSlot={filterSlot}
          recordCount={count}
          activeView={activeView}
          onViewChange={handleViewChange}
          enabledViews={resolvedViews}
        />

        <div className="flex-1 overflow-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="h-full"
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
      </div>
    </div>
  );
}
