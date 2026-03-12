import React, { useState } from "react";
import { Link } from "wouter";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search, Plus, MoreHorizontal, Edit, Trash2, ChevronRight, Home, Download, Printer, ChevronDown,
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
import { motion, AnimatePresence } from "framer-motion";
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

export function DatasetPage<T extends { id: string | number;[key: string]: any }>({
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

  const handleOpenAdd = () => {
    setEditingItem(undefined);
    setIsSheetOpen(true);
  };

  const handleOpenEdit = (item: T) => {
    setEditingItem(item);
    setIsSheetOpen(true);
  };

  const handleSubmit = (formData: any) => {
    if (editingItem) {
      onEdit(editingItem.id, formData);
    } else {
      onAdd(formData);
    }
  };

  const toggleSelect = (id: string | number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === data.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(data.map((d) => d.id)));
    }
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
      columns.map((col) => {
        if (col.accessorKey) return String(item[col.accessorKey] ?? "");
        return "";
      })
    );
    exportToCsv(title.toLowerCase().replace(/\s+/g, "-"), headers, rows);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 h-full flex flex-col max-w-6xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Home className="w-4 h-4" />
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={index}>
            <ChevronRight className="w-4 h-4" />
            {crumb.href ? (
              <Link href={crumb.href} className="hover:text-slate-900 transition-colors">{crumb.label}</Link>
            ) : (
              <span className="text-slate-900 font-medium">{crumb.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
              {title}
              {!isLoading && (
                <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-slate-200 text-xs font-normal px-2">
                  {data.length} records
                </Badge>
              )}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">{description}</p>
          </div>
        </div>
        <Button onClick={handleOpenAdd} size="sm" className="shadow-md shadow-primary/20">
          <Plus className="w-4 h-4 mr-1.5" /> Add {title.replace(/ies$/, "y").replace(/([^y])s$/, "$1")}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col flex-1 min-h-0">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 shrink-0">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="pl-9 bg-white h-9 text-sm"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 bg-white text-slate-600">
                <Download className="w-4 h-4 mr-1.5" /> Export <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportCsv}>
                <Download className="w-4 h-4 mr-2" /> Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-2" /> Print
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-slate-50 sticky top-0 shadow-sm z-10">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10">
                  <Checkbox
                    checked={selected.size === data.length && data.length > 0}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
                {columns.map((col, i) => (
                  <TableHead key={i} className={col.className}>{col.header}</TableHead>
                ))}
                <TableHead className="text-right w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                    {columns.map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>
                    ))}
                    <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 2} className="h-48 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <Icon className="w-12 h-12 text-slate-200 mb-3" />
                      <p className="text-slate-900 font-medium">No records found</p>
                      <p className="text-sm">Try adjusting your search or add a new record.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {data.map((item) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`group bg-white hover:bg-slate-50/80 transition-colors border-b border-slate-100 last:border-0 ${selected.has(item.id) ? "bg-primary/5" : ""}`}
                    >
                      <TableCell>
                        <Checkbox
                          checked={selected.has(item.id)}
                          onCheckedChange={() => toggleSelect(item.id)}
                        />
                      </TableCell>
                      {columns.map((col, i) => (
                        <TableCell key={i} className={col.className}>
                          {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? "") : null}
                        </TableCell>
                      ))}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => handleOpenEdit(item)}>
                              <Edit className="w-4 h-4 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive cursor-pointer focus:bg-red-50 focus:text-red-700" onClick={() => setDeletingItem(item)}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white rounded-xl shadow-2xl px-6 py-3 flex items-center gap-4 animate-in slide-in-from-bottom-4 duration-300">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <div className="w-px h-5 bg-slate-700" />
          <Button size="sm" variant="secondary" className="text-xs" onClick={handleExportCsv}>
            <Download className="w-3.5 h-3.5 mr-1" /> Export CSV
          </Button>
          <Button size="sm" variant="destructive" className="text-xs" onClick={handleBatchDelete}>
            <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete Selected
          </Button>
        </div>
      )}

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-full sm:max-w-md bg-white border-l border-slate-200 overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="font-display text-2xl">
              {editingItem ? `Edit ${title.replace(/ies$/, "y").replace(/([^y])s$/, "$1")}` : `New ${title.replace(/ies$/, "y").replace(/([^y])s$/, "$1")}`}
            </SheetTitle>
            <SheetDescription>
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
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the record <strong>{deletingItem?.[identifierField as keyof T] as React.ReactNode}</strong>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingItem) onDelete(deletingItem);
                setDeletingItem(undefined);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
