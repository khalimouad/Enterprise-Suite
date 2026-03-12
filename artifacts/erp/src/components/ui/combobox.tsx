import * as React from "react";
import { Check, ChevronsUpDown, Search, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface ComboboxOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  allowClear?: boolean;
  isLoading?: boolean;
}

export { Combobox as AsyncCombobox };

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  className,
  name,
  required,
  disabled,
  allowClear = false,
  isLoading = false,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [highlightIndex, setHighlightIndex] = React.useState(-1);
  const listRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleOpenChange = React.useCallback((next: boolean) => {
    setOpen(next);
    if (!next) {
      setSearch("");
      setHighlightIndex(-1);
    }
  }, []);

  const filtered = React.useMemo(() => {
    if (!search) return options;
    const q = search.toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.sublabel?.toLowerCase().includes(q)
    );
  }, [options, search]);

  React.useEffect(() => {
    setHighlightIndex(-1);
  }, [search]);

  const selectOption = React.useCallback((optionValue: string) => {
    if (optionValue === value && allowClear) {
      onValueChange?.("");
    } else {
      onValueChange?.(optionValue);
    }
    setOpen(false);
    setSearch("");
    setHighlightIndex(-1);
  }, [value, allowClear, onValueChange]);

  const handleKeyDown = React.useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightIndex >= 0 && highlightIndex < filtered.length) {
        selectOption(filtered[highlightIndex].value);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleOpenChange(false);
    }
  }, [filtered, highlightIndex, selectOption, handleOpenChange]);

  React.useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll("[data-combobox-item]");
      items[highlightIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [highlightIndex]);

  React.useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const selected = options.find((o) => o.value === value);

  const handleClear = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onValueChange?.("");
  }, [onValueChange]);

  return (
    <>
      {name && <input type="hidden" name={name} value={value || ""} required={required} />}
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              "w-full justify-between font-normal bg-muted/50 hover:bg-muted/70",
              !selected && "text-muted-foreground",
              className
            )}
          >
            <span className="truncate">
              {selected ? selected.label : placeholder}
            </span>
            <span className="flex items-center gap-1 ml-2 shrink-0">
              {allowClear && selected && (
                <span
                  role="button"
                  tabIndex={-1}
                  className="rounded-full p-0.5 hover:bg-foreground/10 transition-colors"
                  onClick={handleClear}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <X className="h-3 w-3 opacity-50 hover:opacity-100" />
                </span>
              )}
              <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <div className="flex items-center border-b px-3 py-2">
            <Search className="mr-2 h-3.5 w-3.5 shrink-0 opacity-50" />
            <input
              ref={inputRef}
              className="flex h-7 w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/60"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div ref={listRef} className="max-h-[220px] overflow-y-auto p-1" role="listbox">
            {isLoading ? (
              <div className="py-4 flex items-center justify-center gap-2 text-[13px] text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </div>
            ) : filtered.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-muted-foreground">
                {emptyMessage}
              </p>
            ) : (
              filtered.map((option, idx) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  data-combobox-item
                  className={cn(
                    "relative flex w-full items-center rounded-sm px-2 py-1.5 text-[13px] outline-none cursor-pointer transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    value === option.value && "bg-accent/50",
                    idx === highlightIndex && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => selectOption(option.value)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-3.5 w-3.5 shrink-0",
                      value === option.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <span className="block truncate">{option.label}</span>
                    {option.sublabel && (
                      <span className="block truncate text-[11px] text-muted-foreground/60">
                        {option.sublabel}
                      </span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
