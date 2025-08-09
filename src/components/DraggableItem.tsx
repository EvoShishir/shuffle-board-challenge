import React from "react";
import type { Item } from "../types";
import { getItemHeight } from "../utils/helpers";

interface DraggableItemProps {
  item: Item;
  draggedId: string | null;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
}

export const DraggableItem: React.FC<DraggableItemProps> = ({
  item,
  draggedId,
  onDragStart,
  onDragEnd,
}) => {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      onDragEnd={onDragEnd}
      className={`draggable ${
        item.color
      } border rounded-lg flex items-center justify-center text-lg font-semibold mb-3 cursor-grab select-none shadow-sm transition-all duration-300 ease-out transform ${
        draggedId === item.id
          ? "opacity-60 scale-95 dragging"
          : "hover:scale-102"
      }`}
      style={{
        height: getItemHeight(item.size),
      }}
    >
      {item.content}
    </div>
  );
};
