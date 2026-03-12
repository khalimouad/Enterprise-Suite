import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PackageOpen } from "lucide-react";

export interface GridViewProps<T extends { id: string | number }> {
  data: T[];
  loading?: boolean;
  renderCard: (item: T) => React.ReactNode;
  emptyIcon?: React.ElementType;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyCta?: React.ReactNode;
  skeletonCount?: number;
}

export function GridView<T extends { id: string | number }>({
  data,
  loading = false,
  renderCard,
  emptyIcon: EmptyIcon = PackageOpen,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters.",
  emptyCta,
  skeletonCount = 6,
}: GridViewProps<T>) {
  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="bg-card rounded-xl border border-border p-5 space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
            <div className="flex items-center justify-between pt-3">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-12" />
            </div>
          </div>
        ))}
      </div>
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
    <div className="p-6 grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
      {data.map((item) => (
        <React.Fragment key={item.id}>
          {renderCard(item)}
        </React.Fragment>
      ))}
    </div>
  );
}
