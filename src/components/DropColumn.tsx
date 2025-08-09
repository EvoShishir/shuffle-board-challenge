import React from "react";
import type { Item, PlaceholderState } from "../types";
import { DraggableItem } from "./DraggableItem";
import { Placeholder } from "./Placeholder";

interface DropColumnProps {
  colId: string;
  items: Item[];
  placeholder: PlaceholderState;
  dragOverColumn: string | null;
  draggedId: string | null;
  animatedPlaceholderHeight: number;
  colRef: (el: HTMLDivElement | null) => void;
  onDragOver: (e: React.DragEvent, colId: string) => void;
  onDrop: (e: React.DragEvent, colId: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
}

export const DropColumn: React.FC<DropColumnProps> = ({
  colId,
  items,
  placeholder,
  dragOverColumn,
  draggedId,
  animatedPlaceholderHeight,
  colRef,
  onDragOver,
  onDrop,
  onDragStart,
  onDragEnd,
}) => {
  const isHighlighted = dragOverColumn === colId;
  const isEmpty = items.length === 0 && !placeholder;

  return (
    <div
      ref={colRef}
      onDragOver={(e) => onDragOver(e, colId)}
      onDrop={(e) => onDrop(e, colId)}
      className={`flex-1 min-h-[520px] p-4 border-2 border-dashed rounded-lg transition-colors relative bg-white ${
        isHighlighted ? "border-blue-300 bg-gray-50" : "border-gray-200"
      }`}
    >
      {isEmpty && <div className="text-gray-400 italic">Drop items here</div>}

      {items.map((item, idx) => (
        <React.Fragment key={item.id}>
          {placeholder &&
            placeholder.colId === colId &&
            placeholder.index === idx && (
              <Placeholder height={animatedPlaceholderHeight} />
            )}

          <DraggableItem
            item={item}
            draggedId={draggedId}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        </React.Fragment>
      ))}

      {placeholder &&
        placeholder.colId === colId &&
        placeholder.index === items.length && (
          <Placeholder height={animatedPlaceholderHeight} />
        )}
    </div>
  );
};
