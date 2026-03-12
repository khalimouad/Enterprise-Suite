import React, { useState } from "react";
import {
  DndContext,
  closestCorners,
  DragOverlay,
  useSensors,
  useSensor,
  PointerSensor,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GripVertical, PackageOpen } from "lucide-react";

export interface KanbanLane<T> {
  id: string;
  label: string;
  color?: string;
  items: T[];
}

export interface KanbanViewProps<T extends { id: string | number }> {
  lanes: KanbanLane<T>[];
  renderCard: (item: T) => React.ReactNode;
  onCardDragEnd?: (itemId: string | number, fromLane: string, toLane: string) => void;
  onCardReorder?: (laneId: string, fromIndex: number, toIndex: number) => void;
  onLaneReorder?: (lanes: KanbanLane<T>[]) => void;
  loading?: boolean;
  emptyIcon?: React.ElementType;
  emptyTitle?: string;
  emptyDescription?: string;
}

function DroppableLane({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `lane-drop-${id}` });
  return (
    <div ref={setNodeRef} className={`p-3 flex-1 overflow-y-auto space-y-3 min-h-[120px] transition-colors ${isOver ? "bg-primary/5" : ""}`}>
      {children}
    </div>
  );
}

function SortableCard<T extends { id: string | number }>({
  item,
  renderCard,
}: {
  item: T;
  renderCard: (item: T) => React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `card-${item.id}` });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {renderCard(item)}
    </div>
  );
}

function SortableLaneColumn<T extends { id: string | number }>({
  lane,
  renderCard,
}: {
  lane: KanbanLane<T>;
  renderCard: (item: T) => React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `lane-${lane.id}` });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex-shrink-0 w-80 flex flex-col bg-muted/30 rounded-2xl border border-border">
      <div
        className={`px-4 py-3 border-b rounded-t-2xl font-semibold flex justify-between items-center cursor-grab active:cursor-grabbing ${lane.color || "bg-muted"}`}
        {...attributes}
        {...listeners}
      >
        <span className="flex items-center gap-2">
          <GripVertical className="w-4 h-4 opacity-40" />
          {lane.label}
        </span>
        <Badge variant="secondary" className="bg-background/80 text-foreground hover:bg-background/80">
          {lane.items.length}
        </Badge>
      </div>
      <SortableContext items={lane.items.map((i) => `card-${i.id}`)} strategy={verticalListSortingStrategy}>
        <DroppableLane id={lane.id}>
          {lane.items.map((item) => (
            <SortableCard key={item.id} item={item} renderCard={renderCard} />
          ))}
          {lane.items.length === 0 && (
            <div className="h-24 flex items-center justify-center border-2 border-dashed border-border rounded-xl text-muted-foreground text-sm">
              No items
            </div>
          )}
        </DroppableLane>
      </SortableContext>
    </div>
  );
}

export function KanbanView<T extends { id: string | number }>({
  lanes: externalLanes,
  renderCard,
  onCardDragEnd,
  onCardReorder,
  onLaneReorder,
  loading = false,
  emptyIcon: EmptyIcon = PackageOpen,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters.",
}: KanbanViewProps<T>) {
  const [activeItem, setActiveItem] = useState<T | null>(null);
  const [activeLaneId, setActiveLaneId] = useState<string | null>(null);
  const [laneOrder, setLaneOrder] = useState<string[]>(() => externalLanes.map((l) => l.id));

  React.useEffect(() => {
    const externalIds = externalLanes.map((l) => l.id);
    const currentIds = new Set(laneOrder);
    const externalSet = new Set(externalIds);
    if (externalIds.length !== laneOrder.length || externalIds.some((id) => !currentIds.has(id))) {
      setLaneOrder(externalIds);
    }
  }, [externalLanes]);

  const lanes = laneOrder
    .map((id) => externalLanes.find((l) => l.id === id))
    .filter((l): l is KanbanLane<T> => l != null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const findLaneByItemId = (itemId: string): KanbanLane<T> | undefined => {
    const cardId = itemId.startsWith("card-") ? itemId.slice(5) : itemId;
    return lanes.find((lane) => lane.items.some((item) => String(item.id) === cardId));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const activeId = String(event.active.id);
    if (activeId.startsWith("lane-")) {
      setActiveLaneId(activeId.slice(5));
    } else if (activeId.startsWith("card-")) {
      const cardId = activeId.slice(5);
      const lane = findLaneByItemId(cardId);
      if (lane) {
        const item = lane.items.find((i) => String(i.id) === cardId);
        if (item) setActiveItem(item);
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const activeId = String(active.id);
    const overId = over ? String(over.id) : null;

    if (activeId.startsWith("lane-") && overId?.startsWith("lane-")) {
      const oldIndex = laneOrder.indexOf(activeId.slice(5));
      const newIndex = laneOrder.indexOf(overId.slice(5));
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const newOrder = arrayMove(laneOrder, oldIndex, newIndex);
        setLaneOrder(newOrder);
        if (onLaneReorder) {
          const reorderedLanes = newOrder
            .map((id) => externalLanes.find((l) => l.id === id))
            .filter((l): l is KanbanLane<T> => l != null);
          onLaneReorder(reorderedLanes);
        }
      }
    } else if (activeId.startsWith("card-") && overId) {
      const cardId = activeId.slice(5);
      const fromLane = findLaneByItemId(cardId);
      let toLaneId: string | undefined;

      if (overId.startsWith("lane-drop-")) {
        toLaneId = overId.slice(10);
      } else if (overId.startsWith("card-")) {
        toLaneId = findLaneByItemId(overId.slice(5))?.id;
      }

      if (fromLane && toLaneId) {
        if (fromLane.id !== toLaneId) {
          onCardDragEnd?.(cardId, fromLane.id, toLaneId);
        } else if (onCardReorder && overId.startsWith("card-")) {
          const overCardId = overId.slice(5);
          const fromIndex = fromLane.items.findIndex((i) => String(i.id) === cardId);
          const toIndex = fromLane.items.findIndex((i) => String(i.id) === overCardId);
          if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
            onCardReorder(fromLane.id, fromIndex, toIndex);
          }
        }
      }
    }

    setActiveItem(null);
    setActiveLaneId(null);
  };

  if (loading) {
    return (
      <div className="p-6 h-full flex gap-6 overflow-x-auto">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex-shrink-0 w-80 flex flex-col bg-muted/30 rounded-2xl border border-border">
            <div className="px-4 py-3 border-b rounded-t-2xl">
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="p-3 space-y-3">
              {[1, 2, 3].map((j) => (
                <div key={j} className="bg-card p-4 rounded-xl border border-border space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const totalItems = lanes.reduce((sum, l) => sum + l.items.length, 0);

  if (totalItems === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <EmptyIcon className="w-14 h-14 text-muted-foreground/30 mb-4" />
        <p className="text-lg font-semibold text-foreground">{emptyTitle}</p>
        <p className="text-sm text-muted-foreground mt-1 text-center max-w-sm">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={lanes.map((l) => `lane-${l.id}`)} strategy={horizontalListSortingStrategy}>
        <div className="p-6 h-full flex gap-6 overflow-x-auto">
          {lanes.map((lane) => (
            <SortableLaneColumn key={lane.id} lane={lane} renderCard={renderCard} />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeItem ? (
          <div className="opacity-90 rotate-2 scale-105 shadow-xl">
            {renderCard(activeItem)}
          </div>
        ) : activeLaneId ? (
          <div className="opacity-80 w-80 bg-muted/50 rounded-2xl border border-primary/30 p-4 shadow-xl">
            <p className="font-semibold text-foreground text-center">
              {lanes.find((l) => l.id === activeLaneId)?.label}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
