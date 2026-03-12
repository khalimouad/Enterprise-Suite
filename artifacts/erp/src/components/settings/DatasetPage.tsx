import React, { useState } from "react";
import { Link } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  ChevronRight,
  Home,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from "framer-motion";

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
  identifierField?: keyof T; // e.g. "name" or "code" to show in delete dialog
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

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col max-w-6xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
        <Home className="w-4 h-4" />
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={index}>
            <ChevronRight className="w-4 h-4" />
            {crumb.href ? (
              <Link href={crumb.href} className="hover:text-slate-900 transition-colors">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-slate-900 font-medium">{crumb.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-3">
              {title}
              {!isLoading && (
                <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-slate-200 text-sm font-normal px-2.5">
                  {data.length} records
                </Badge>
              )}
            </h1>
            <p className="text-slate-500 mt-1">{description}</p>
          </div>
        </div>
        <Button onClick={handleOpenAdd} className="shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-transform">
          <Plus className="w-4 h-4 mr-2" /> Add {title.replace(/s$/, '')}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col flex-1 min-h-0">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 shrink-0">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="pl-9 bg-white hover-elevate focus-visible:ring-primary/20 transition-all duration-200"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-slate-50 sticky top-0 shadow-sm z-10">
              <TableRow className="hover:bg-transparent">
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
                    {columns.map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>
                    ))}
                    <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} className="h-48 text-center text-slate-500">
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
                      className="group bg-white hover:bg-slate-50/80 transition-colors border-b border-slate-100 last:border-0"
                    >
                      {columns.map((col, i) => (
                        <TableCell key={i} className={col.className}>
                          {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? '') : null}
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

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-full sm:max-w-md bg-white border-l border-slate-200 overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="font-display text-2xl">
              {editingItem ? `Edit ${title.replace(/s$/, '')}` : `New ${title.replace(/s$/, '')}`}
            </SheetTitle>
            <SheetDescription>
              {editingItem ? 'Update the details below.' : 'Fill in the details to create a new record.'}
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
