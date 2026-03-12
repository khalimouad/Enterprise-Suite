import React, { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  LayoutList,
  LayoutGrid,
  Kanban,
  Download,
  Printer,
  AlignJustify,
  AlignCenter,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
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

export type ViewMode = "list" | "grid" | "kanban";

interface FilterConfig {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

interface PageShellProps {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  recordCount?: number;
  views?: ViewMode[];
  currentView?: ViewMode;
  onViewChange?: (view: ViewMode) => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  filterValues?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
  onAdd?: () => void;
  addLabel?: string;
  exportCsv?: () => void;
  exportPrint?: () => void;
  rowDensity?: "compact" | "comfortable";
  onRowDensityChange?: (d: "compact" | "comfortable") => void;
  selectedCount?: number;
  batchActions?: React.ReactNode;
  children: React.ReactNode;
  headerExtra?: React.ReactNode;
}

export function PageShell({
  title,
  subtitle,
  icon: Icon,
  recordCount,
  views,
  currentView = "list",
  onViewChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters,
  filterValues,
  onFilterChange,
  onAdd,
  addLabel,
  exportCsv,
  exportPrint,
  rowDensity,
  onRowDensityChange,
  selectedCount = 0,
  batchActions,
  children,
  headerExtra,
}: PageShellProps) {
  const viewIcons: Record<ViewMode, React.ElementType> = {
    list: LayoutList,
    grid: LayoutGrid,
    kanban: Kanban,
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
              {title}
              {recordCount !== undefined && (
                <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-slate-200 text-xs font-normal px-2">
                  {recordCount}
                </Badge>
              )}
            </h1>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {headerExtra}
          {onAdd && (
            <Button onClick={onAdd} size="sm" className="shadow-md shadow-primary/20">
              <Plus className="w-4 h-4 mr-1.5" /> {addLabel || `New ${title.replace(/s$/, "")}`}
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col flex-1 min-h-0">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            {onSearchChange && (
              <div className="relative max-w-xs w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-9 bg-white h-9 text-sm"
                />
              </div>
            )}
            {filters?.map((f) => (
              <select
                key={f.key}
                value={filterValues?.[f.key] || ""}
                onChange={(e) => onFilterChange?.(f.key, e.target.value)}
                className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {(exportCsv || exportPrint) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 bg-white text-slate-600">
                    <Download className="w-4 h-4 mr-1.5" /> Export <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {exportCsv && (
                    <DropdownMenuItem onClick={exportCsv}>
                      <Download className="w-4 h-4 mr-2" /> Export CSV
                    </DropdownMenuItem>
                  )}
                  {exportPrint && (
                    <DropdownMenuItem onClick={exportPrint}>
                      <Printer className="w-4 h-4 mr-2" /> Print
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {onRowDensityChange && (
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 bg-white"
                onClick={() => onRowDensityChange(rowDensity === "compact" ? "comfortable" : "compact")}
                title={rowDensity === "compact" ? "Comfortable rows" : "Compact rows"}
              >
                {rowDensity === "compact" ? <AlignJustify className="w-4 h-4" /> : <AlignCenter className="w-4 h-4" />}
              </Button>
            )}

            {views && views.length > 1 && onViewChange && (
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/60">
                {views.map((v) => {
                  const VIcon = viewIcons[v];
                  return (
                    <Button
                      key={v}
                      variant="ghost"
                      size="sm"
                      className={`px-2.5 py-1 h-8 rounded-md text-xs ${
                        currentView === v
                          ? "bg-white shadow-sm text-primary font-medium"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                      onClick={() => onViewChange(v)}
                    >
                      <VIcon className="w-3.5 h-3.5 mr-1.5" />
                      {v.charAt(0).toUpperCase() + v.slice(1)}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-50/30 relative">
          {children}
        </div>
      </div>

      {selectedCount > 0 && batchActions && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white rounded-xl shadow-2xl px-6 py-3 flex items-center gap-4 animate-in slide-in-from-bottom-4 duration-300">
          <span className="text-sm font-medium">{selectedCount} selected</span>
          <div className="w-px h-5 bg-slate-700" />
          {batchActions}
        </div>
      )}
    </div>
  );
}

interface FormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function FormSheet({ open, onOpenChange, title, description, children }: FormSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md bg-white border-l border-slate-200 overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="font-display text-2xl">{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: React.ReactNode;
  onConfirm: () => void;
  confirmLabel?: string;
  variant?: "destructive" | "default";
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title = "Are you sure?",
  description,
  onConfirm,
  confirmLabel = "Delete",
  variant = "destructive",
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={variant === "destructive" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface QuickPreviewPanelProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  onEdit?: () => void;
  children: React.ReactNode;
}

export function QuickPreviewPanel({ open, onClose, title, onEdit, children }: QuickPreviewPanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-[400px] bg-white border-l border-slate-200 shadow-2xl z-40 flex flex-col animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/50">
        <h3 className="font-semibold text-slate-900 text-lg">{title || "Details"}</h3>
        <div className="flex items-center gap-2">
          {onEdit && (
            <Button size="sm" variant="outline" onClick={onEdit}>
              Edit
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-6">{children}</div>
    </div>
  );
}

export function exportToCsv(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
