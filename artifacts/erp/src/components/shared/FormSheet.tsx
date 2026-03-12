import React, { useRef, useState, useCallback } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

export interface FormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  error?: string | null;
  wide?: boolean;
}

function MobileBottomSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  error,
}: FormSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [dragY, setDragY] = useState(0);
  const dragStartY = useRef(0);
  const isDragging = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    isDragging.current = true;
    dragStartY.current = e.touches[0].clientY;
    setDragY(0);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    if (delta > 0) {
      setDragY(delta);
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const sheetHeight = sheetRef.current?.offsetHeight || window.innerHeight * 0.9;
    if (dragY > sheetHeight * 0.3) {
      onOpenChange(false);
    }
    setDragY(0);
  }, [dragY, onOpenChange]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            ref={sheetRef}
            initial={{ y: "100%" }}
            animate={{ y: dragY }}
            exit={{ y: "100%" }}
            transition={isDragging.current ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl flex flex-col"
            style={{ maxHeight: "90vh" }}
          >
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing shrink-0"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="w-10 h-1 rounded-full bg-muted-foreground/20" />
            </div>

            <div className="px-5 pb-3 shrink-0">
              <h2 className="font-display text-lg font-semibold">{title}</h2>
              {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
            </div>

            {error && (
              <div className="px-5 pb-3 shrink-0">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              </div>
            )}

            <form onSubmit={onSubmit} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-5">
                {children}
              </div>

              <div className="shrink-0 border-t border-border px-5 py-3 flex gap-3 justify-end bg-card" style={{ paddingBottom: "calc(0.75rem + var(--sab, 0px))" }}>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting} className="min-h-[44px]">
                  {cancelLabel}
                </Button>
                <Button type="submit" disabled={isSubmitting} className="min-h-[44px]">
                  {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isSubmitting ? "Saving..." : submitLabel}
                </Button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function FormSheet(props: FormSheetProps) {
  const isMobile = useIsMobile();
  const {
    open,
    onOpenChange,
    title,
    description,
    children,
    onSubmit,
    isSubmitting = false,
    submitLabel = "Save",
    cancelLabel = "Cancel",
    error,
    wide = false,
  } = props;

  if (isMobile) {
    return <MobileBottomSheet {...props} />;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className={`${wide ? "w-full sm:max-w-2xl" : "w-full sm:max-w-md"} bg-card border-l border-border overflow-y-auto flex flex-col`}>
        <SheetHeader className="mb-6">
          <SheetTitle className="font-display text-2xl">{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={onSubmit} className="flex-1 flex flex-col">
          <div className={`flex-1 space-y-5 ${wide ? "md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-5 md:space-y-0" : ""}`}>
            {children}
          </div>

          <div className="pt-6 flex gap-3 justify-end border-t border-border mt-6 sticky bottom-0 bg-card pb-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              {cancelLabel}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isSubmitting ? "Saving..." : submitLabel}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
