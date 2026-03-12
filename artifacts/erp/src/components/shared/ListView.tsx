import React from "react";
import { ChevronUp, ChevronDown, MoreHorizontal, Edit, Copy, Trash2, PackageOpen } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface ListColumn<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  sortable?: boolean;
  sortKey?: string;
  className?: string;
}

export type SortDirection = "asc" | "desc";

export interface ListViewProps<T extends { id: string | number }> {
  columns: ListColumn<T>[];
  data: T[];
  loading?: boolean;
  sortField?: string;
  sortDirection?: SortDirection;
  onSort?: (field: string, direction: SortDirection) => void;
  onRowAction?: (action: "edit" | "duplicate" | "delete", item: T) => void;
  selectable?: boolean;
  selectedIds?: Set<string | number>;
  onSelectionChange?: (ids: Set<string | number>) => void;
  emptyIcon?: React.ElementType;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyCta?: React.ReactNode;
  skeletonRows?: number;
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
  skeletonRows = 5,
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
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(data.map((d) => d.id)));
    }
  };

  const toggleOne = (id: string | number) => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  if (loading) {
    return (
      <Table>
        <TableHeader className="bg-muted/50 sticky top-0 z-10">
          <TableRow className="hover:bg-transparent">
            {selectable && <TableHead className="w-12" />}
            {columns.map((col, i) => (
              <TableHead key={i} className={col.className}>{col.header}</TableHead>
            ))}
            {onRowAction && <TableHead className="text-right w-[80px]">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: skeletonRows }).map((_, i) => (
            <TableRow key={i}>
              {selectable && <TableCell><Skeleton className="h-4 w-4" /></TableCell>}
              {columns.map((_, j) => (
                <TableCell key={j}><Skeleton className="h-5 w-full max-w-[200px]" /></TableCell>
              ))}
              {onRowAction && <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <EmptyIcon className="w-14 h-14 text-muted-foreground/30 mb-4" />
        <p className="text-lg font-semibold text-foreground">{emptyTitle}</p>
        <p className="text-sm text-muted-foreground mt-1 text-center max-w-sm">{emptyDescription}</p>
        {emptyCta && <div className="mt-4">{emptyCta}</div>}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader className="bg-muted/50 sticky top-0 z-10">
        <TableRow className="hover:bg-transparent">
          {selectable && (
            <TableHead className="w-12">
              <Checkbox
                checked={allSelected ? true : someSelected ? "indeterminate" : false}
                onCheckedChange={toggleAll}
              />
            </TableHead>
          )}
          {columns.map((col, i) => {
            const field = col.sortKey || (col.accessorKey ? String(col.accessorKey) : col.header);
            const isSorted = col.sortable && sortField === field;
            return (
              <TableHead
                key={i}
                className={`${col.className || ""} ${col.sortable ? "cursor-pointer select-none hover:text-foreground" : ""}`}
                onClick={() => handleSort(col)}
              >
                <span className="inline-flex items-center gap-1.5">
                  {col.header}
                  {col.sortable && isSorted && (
                    sortDirection === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </span>
              </TableHead>
            );
          })}
          {onRowAction && <TableHead className="text-right w-[80px]">Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item) => (
          <TableRow key={item.id} className="group hover:bg-muted/30 transition-colors">
            {selectable && (
              <TableCell>
                <Checkbox
                  checked={selectedIds.has(item.id)}
                  onCheckedChange={() => toggleOne(item.id)}
                />
              </TableCell>
            )}
            {columns.map((col, i) => (
              <TableCell key={i} className={col.className}>
                {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? "") : null}
              </TableCell>
            ))}
            {onRowAction && (
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem className="cursor-pointer" onClick={() => onRowAction("edit", item)}>
                      <Edit className="w-4 h-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onClick={() => onRowAction("duplicate", item)}>
                      <Copy className="w-4 h-4 mr-2" /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive cursor-pointer focus:bg-destructive/5 focus:text-destructive" onClick={() => onRowAction("delete", item)}>
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
