import React, { useState } from "react";
import { Link } from "wouter";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search, Plus, MoreHorizontal, Edit, Trash2, ChevronRight, Home, Download, Printer,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { exportToCsv } from "@/components/layout/PageShell";

export interface ColumnDef<T> {
  header: string;
  accessorKey?: keyof T | string;
  cell?: (item: T) => React.ReactNode;
  className?: string;
}

interface DatasetPageProps<T> {
  title: string;
  description: string;
  icon: React.ElementType;
  breadcrumbs: { label: string; href?: string }[];
  columns: ColumnDef<T>[];
  data: T[];
  isLoading: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
  onAdd: (data: any) => void;
  onEdit: (id: string | number, data: any) => void;
  onDelete: (item: T) => void;
  FormComponent: React.ComponentType<{
    initialData?: T;
    onSubmit: (data: any) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
  }>;
  isSubmitting?: boolean;
  identifierField?: keyof T;
}

export function DatasetPage<T extends { id: string | number; [key: string]: any }>({
  title,
  description,
  icon: Icon,
  breadcrumbs,
  columns,
  data,
  isLoading,
  searchPlaceholder = "Search...",
  onSearchChange,
  searchValue,
  onAdd,
  onEdit,
  onDelete,
  FormComponent,
  isSubmitting,
  identifierField = "name" as keyof T,
}: DatasetPageProps<T>) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | undefined>(undefined);
  const [deletingItem, setDeletingItem] = useState<T | undefined>(undefined);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());

  const singularTitle = title.replace(/ies$/, "y").replace(/([^y])s$/, "$1");

  const handleOpenAdd = () => { setEditingItem(undefined); setIsSheetOpen(true); };
  const handleOpenEdit = (item: T) => { setEditingItem(item); setIsSheetOpen(true); };

  const handleSubmit = (formData: any) => {
    if (editingItem) onEdit(editingItem.id, formData);
    else onAdd(formData);
    setIsSheetOpen(false);
  };

  const toggleSelect = (id: string | number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected(selected.size === data.length ? new Set() : new Set(data.map((d) => d.id)));
  };

  const handleBatchDelete = () => {
    selected.forEach((id) => {
      const item = data.find((d) => d.id === id);
      if (item) onDelete(item);
    });
    setSelected(new Set());
  };

  const handleExportCsv = () => {
    const headers = columns.map((c) => c.header);
    const rows = data.map((item) =>
      columns.map((col) => (col.accessorKey ? String(item[col.accessorKey] ?? "") : ""))
    );
    exportToCsv(title.toLowerCase().replace(/\s+/g, "-"), headers, rows);
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-300">
      <div className="flex items-center gap-1.5 text-xs text-slate-400 px-6 pt-4 pb-2">
        <Home className="w-3.5 h-3.5" />
        {breadcrumbs.map((crumb, i) => (
          <React.Fragment key={i}>
            <ChevronRight className="w-3 h-3" />
            {crumb.href ? (
              <Link href={crumb.href} className="hover:text-slate-700 transition-colors">{crumb.label}</Link>
            ) : (
              <span className="text-slate-600 font-medium">{crumb.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="flex items-center justify-between px-6 pb-4 shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">{title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
        <Button onClick={handleOpenAdd} size="sm" className="h-8 text-xs font-medium">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add {singularTitle}
        </Button>
      </div>

      <div className="mx-6 bg-white rounded-lg border border-slate-200 flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center gap-3 px-3 py-2 border-b border-slate-100 shrink-0">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="pl-8 h-7 text-xs bg-slate-50 border-slate-200 focus:bg-white"
            />
          </div>
          <div className="flex-1" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-slate-500 hover:text-slate-800">
                <Download className="w-3.5 h-3.5 mr-1.5" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={handleExportCsv} className="text-xs">
                <Download className="w-3.5 h-3.5 mr-2" /> Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.print()} className="text-xs">
                <Printer className="w-3.5 h-3.5 mr-2" /> Print
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="text-[11px] text-slate-400 pl-1 border-l border-slate-200">
            {isLoading ? "—" : data.length} records
          </span>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-slate-50">
              <TableRow className="hover:bg-transparent border-b border-slate-200">
                <TableHead className="w-9 py-2">
                  <Checkbox
                    checked={selected.size === data.length && data.length > 0}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
                {columns.map((col, i) => (
                  <TableHead
                    key={i}
                    className={`text-[10px] font-semibold uppercase tracking-wider text-slate-400 py-2 ${col.className ?? ""}`}
                  >
                    {col.header}
                  </TableHead>
                ))}
                <TableHead className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 text-right py-2 w-16">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i} className="border-b border-slate-100">
                    <TableCell className="py-2"><Skeleton className="h-4 w-4" /></TableCell>
                    {columns.map((_, j) => (
                      <TableCell key={j} className="py-2"><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                    <TableCell className="py-2"><Skeleton className="h-6 w-6 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 2} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Icon className="w-10 h-10 text-slate-200" />
                      <p className="text-sm font-medium text-slate-600">No records found</p>
                      <p className="text-xs text-slate-400">Try adjusting your search or add a new record.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item) => (
                  <TableRow
                    key={item.id}
                    className={`group border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors cursor-default ${selected.has(item.id) ? "bg-blue-50/50" : ""}`}
                  >
                    <TableCell className="py-2">
                      <Checkbox
                        checked={selected.has(item.id)}
                        onCheckedChange={() => toggleSelect(item.id)}
                      />
                    </TableCell>
                    {columns.map((col, i) => (
                      <TableCell key={i} className={`text-xs py-2.5 ${col.className ?? ""}`}>
                        {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? "") : null}
                      </TableCell>
                    ))}
                    <TableCell className="py-2 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100">
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => handleOpenEdit(item)}>
                            <Edit className="w-3.5 h-3.5 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-xs text-destructive cursor-pointer focus:bg-red-50 focus:text-red-700" onClick={() => setDeletingItem(item)}>
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="border-t border-slate-100 px-4 py-1.5 flex items-center justify-between shrink-0 bg-slate-50/50">
          <span className="text-[11px] text-slate-500">
            {selected.size > 0 ? `${selected.size} selected · ` : ""}{data.length} records
          </span>
          <span className="text-[11px] text-slate-400">
            Showing all {data.length} records
          </span>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white rounded-full shadow-2xl px-5 py-2.5 flex items-center gap-3 animate-in slide-in-from-bottom-4 duration-200">
          <span className="text-xs font-medium">{selected.size} selected</span>
          <div className="w-px h-4 bg-slate-700" />
          <Button size="sm" variant="secondary" className="h-6 text-xs px-2.5 rounded-full" onClick={handleExportCsv}>
            <Download className="w-3 h-3 mr-1" /> Export
          </Button>
          <Button size="sm" variant="destructive" className="h-6 text-xs px-2.5 rounded-full" onClick={handleBatchDelete}>
            <Trash2 className="w-3 h-3 mr-1" /> Delete
          </Button>
        </div>
      )}

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-full sm:max-w-md bg-white border-l border-slate-200 overflow-y-auto">
          <SheetHeader className="mb-5">
            <SheetTitle className="text-lg font-semibold">
              {editingItem ? `Edit ${singularTitle}` : `New ${singularTitle}`}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {editingItem ? "Update the details below." : "Fill in the details to create a new record."}
            </SheetDescription>
          </SheetHeader>
          <FormComponent
            initialData={editingItem}
            onSubmit={handleSubmit}
            onCancel={() => setIsSheetOpen(false)}
            isSubmitting={isSubmitting}
          />
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deletingItem} onOpenChange={(open) => !open && setDeletingItem(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this record?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              This will permanently delete <strong>{deletingItem?.[identifierField as keyof T] as React.ReactNode}</strong>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs h-8">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { if (deletingItem) onDelete(deletingItem); setDeletingItem(undefined); }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs h-8"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
