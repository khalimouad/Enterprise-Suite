import React from "react";
import { ChevronUp, ChevronDown, MoreHorizontal, MoreVertical, Edit, Copy, Trash2, PackageOpen, ChevronLeft, ChevronRight, Archive, Printer, CheckCircle2 } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";

export interface ListColumn<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  sortable?: boolean;
  sortKey?: string;
  className?: string;
  width?: string;
}

export type SortDirection = "asc" | "desc";

export type RowAction = "edit" | "duplicate" | "delete" | "archive" | "print" | "confirm";

export interface ListViewProps<T extends { id: string | number }> {
  columns: ListColumn<T>[];
  data: T[];
  loading?: boolean;
  sortField?: string;
  sortDirection?: SortDirection;
  onSort?: (field: string, direction: SortDirection) => void;
  onRowAction?: (action: RowAction, item: T) => void;
  selectable?: boolean;
  selectedIds?: Set<string | number>;
  onSelectionChange?: (ids: Set<string | number>) => void;
  emptyIcon?: React.ElementType;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyCta?: React.ReactNode;
  skeletonRows?: number;
  onRowClick?: (item: T) => void;
}

function RowActionMenu<T extends { id: string | number }>({
  item,
  onRowAction,
  isMobile,
}: {
  item: T;
  onRowAction: (action: RowAction, item: T) => void;
  isMobile?: boolean;
}) {
  const iconSize = "w-3.5 h-3.5";
  const rowH = isMobile ? "min-h-[44px]" : "h-8";

  return (
    <DropdownMenuContent align="end" className="w-44 text-[13px]">
      <DropdownMenuItem className={`text-[13px] cursor-pointer ${rowH}`} onClick={() => onRowAction("edit", item)}>
        <Edit className={`${iconSize} mr-2 text-muted-foreground`} /> Edit
      </DropdownMenuItem>
      <DropdownMenuItem className={`text-[13px] cursor-pointer ${rowH}`} onClick={() => onRowAction("duplicate", item)}>
        <Copy className={`${iconSize} mr-2 text-muted-foreground`} /> Duplicate
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem className={`text-[13px] cursor-pointer ${rowH}`} onClick={() => onRowAction("confirm", item)}>
        <CheckCircle2 className={`${iconSize} mr-2 text-muted-foreground`} /> Confirm
      </DropdownMenuItem>
      <DropdownMenuItem className={`text-[13px] cursor-pointer ${rowH}`} onClick={() => onRowAction("print", item)}>
        <Printer className={`${iconSize} mr-2 text-muted-foreground`} /> Print
      </DropdownMenuItem>
      <DropdownMenuItem className={`text-[13px] cursor-pointer ${rowH}`} onClick={() => onRowAction("archive", item)}>
        <Archive className={`${iconSize} mr-2 text-muted-foreground`} /> Archive
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={`text-[13px] text-destructive cursor-pointer ${rowH} focus:bg-destructive/5 focus:text-destructive`}
        onClick={() => onRowAction("delete", item)}
      >
        <Trash2 className={`${iconSize} mr-2`} /> Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}

export function ListView<T extends { id: string | number }>({
  columns,
  data,
  loading = false,
  sortField,
  sortDirection,
  onSort,
  onRowAction,
  selectable = false,
  selectedIds = new Set(),
  onSelectionChange,
  emptyIcon: EmptyIcon = PackageOpen,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters.",
  emptyCta,
  skeletonRows = 8,
  onRowClick,
}: ListViewProps<T>) {
  const handleSort = (col: ListColumn<T>) => {
    if (!col.sortable || !onSort) return;
    const field = col.sortKey || (col.accessorKey ? String(col.accessorKey) : col.header);
    const newDir: SortDirection = sortField === field && sortDirection === "asc" ? "desc" : "asc";
    onSort(field, newDir);
  };

  const allSelected = data.length > 0 && selectedIds.size === data.length;
  const someSelected = selectedIds.size > 0 && !allSelected;

  const toggleAll = () => {
    if (!onSelectionChange) return;
    onSelectionChange(allSelected ? new Set() : new Set(data.map((d) => d.id)));
  };

  const toggleOne = (id: string | number) => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  const isMobile = useIsMobile();
  const colSpan = (selectable ? 1 : 0) + columns.length + (onRowAction ? 1 : 0);

  if (loading && isMobile) {
    return (
      <div className="flex-1 overflow-auto p-3 space-y-2">
        {Array.from({ length: skeletonRows }).map((_, i) => (
          <div key={i} className="bg-card rounded-lg border border-border p-4 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (isMobile && data.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4">
        <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
          <EmptyIcon className="w-7 h-7 text-muted-foreground/40" />
        </div>
        <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
        <p className="text-xs text-muted-foreground mt-1 text-center max-w-sm">{emptyDescription}</p>
        {emptyCta && <div className="mt-4">{emptyCta}</div>}
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="flex-1 overflow-auto">
        {data.map((item) => {
          const primaryCol = columns[0];
          const secondaryCols = columns.slice(1);
          const primaryValue = primaryCol?.cell ? primaryCol.cell(item) : primaryCol?.accessorKey ? String(item[primaryCol.accessorKey] ?? "") : "";
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 px-4 py-3 min-h-[64px] border-b border-border/40 active:bg-muted/50 transition-colors"
              onClick={() => onRowClick?.(item)}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground truncate">{primaryValue}</div>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                  {secondaryCols.slice(0, 3).map((col, i) => {
                    const val = col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? "") : "";
                    return (
                      <span key={i} className="text-xs text-muted-foreground truncate max-w-[150px]">{val}</span>
                    );
                  })}
                </div>
              </div>
              {onRowAction && (
                <div onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-11 w-11 min-h-[44px] min-w-[44px] text-muted-foreground shrink-0">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <RowActionMenu item={item} onRowAction={onRowAction} isMobile />
                  </DropdownMenu>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="overflow-auto flex-1">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-0 bg-muted/30">
              {selectable && <TableHead className="w-10 pl-4" />}
              {columns.map((col, i) => (
                <TableHead key={i} className={`h-9 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 ${col.className || ""}`} style={col.width ? { width: col.width } : undefined}>
                  {col.header}
                </TableHead>
              ))}
              {onRowAction && <TableHead className="w-12" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: skeletonRows }).map((_, i) => (
              <TableRow key={i} className="border-b border-border/50">
                {selectable && <TableCell className="pl-4"><Skeleton className="h-4 w-4" /></TableCell>}
                {columns.map((_, j) => (
                  <TableCell key={j}><Skeleton className="h-4 w-full max-w-[180px]" /></TableCell>
                ))}
                {onRowAction && <TableCell />}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4">
        <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
          <EmptyIcon className="w-7 h-7 text-muted-foreground/40" />
        </div>
        <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
        <p className="text-xs text-muted-foreground mt-1 text-center max-w-sm">{emptyDescription}</p>
        {emptyCta && <div className="mt-4">{emptyCta}</div>}
      </div>
    );
  }

  return (
    <div className="overflow-auto flex-1">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-0 bg-muted/30 sticky top-0 z-10">
            {selectable && (
              <TableHead className="w-10 pl-4">
                <Checkbox
                  checked={allSelected ? true : someSelected ? "indeterminate" : false}
                  onCheckedChange={toggleAll}
                  className="h-3.5 w-3.5"
                />
              </TableHead>
            )}
            {columns.map((col, i) => {
              const field = col.sortKey || (col.accessorKey ? String(col.accessorKey) : col.header);
              const isSorted = col.sortable && sortField === field;
              return (
                <TableHead
                  key={i}
                  className={`h-9 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 select-none ${col.className || ""} ${col.sortable ? "cursor-pointer hover:text-foreground" : ""}`}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={() => handleSort(col)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && (
                      <span className={`transition-opacity ${isSorted ? "opacity-100" : "opacity-0"}`}>
                        {sortDirection === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </span>
                    )}
                  </span>
                </TableHead>
              );
            })}
            {onRowAction && <TableHead className="w-12" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item, idx) => (
            <TableRow
              key={item.id}
              className={`group border-b border-border/40 transition-colors ${onRowClick ? "cursor-pointer" : ""} ${
                selectedIds.has(item.id) ? "bg-primary/4" : "hover:bg-muted/40"
              }`}
              onClick={() => onRowClick?.(item)}
            >
              {selectable && (
                <TableCell className="pl-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={selectedIds.has(item.id)}
                    onCheckedChange={() => toggleOne(item.id)}
                    className="h-3.5 w-3.5"
                  />
                </TableCell>
              )}
              {columns.map((col, i) => (
                <TableCell key={i} className={`py-2.5 text-[13px] ${col.className || ""}`}>
                  {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? "") : null}
                </TableCell>
              ))}
              {onRowAction && (
                <TableCell className="py-2.5 text-right pr-3" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <RowActionMenu item={item} onRowAction={onRowAction} />
                  </DropdownMenu>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
