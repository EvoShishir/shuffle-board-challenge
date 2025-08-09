import { useState } from "react";
import type { Columns } from "./types";
import { generateRandomData } from "./utils/helpers";
import { useDragAndDrop } from "./hooks/useDragAndDrop";
import { usePlaceholderAnimation } from "./hooks/usePlaceholderAnimation";
import { DragOverlay } from "./components/DragOverlay";
import { DropColumn } from "./components/DropColumn";

const initialData: Columns = generateRandomData();

export default function ShuffleBoard() {
  const [columns, setColumns] = useState<Columns>(initialData);

  const {
    draggedId,
    placeholder,
    dragOverColumn,
    placeholderHeight,
    animatedPlaceholderHeight,
    setAnimatedPlaceholderHeight,
    showingPlaceholder,
    setShowingPlaceholder,
    colRefs,
    darkOverlayRef,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
  } = useDragAndDrop(columns, setColumns);

  usePlaceholderAnimation(
    placeholder,
    placeholderHeight,
    setAnimatedPlaceholderHeight,
    setShowingPlaceholder
  );

  return (
    <div className="relative w-1/3 h-full mx-auto">
      <DragOverlay
        darkOverlayRef={
          darkOverlayRef as React.RefObject<HTMLDivElement | null>
        }
        draggedId={draggedId}
      />

      <div className="flex gap-6 p-6">
        {Object.keys(columns).map((colId) => (
          <DropColumn
            key={colId}
            colId={colId}
            items={columns[colId]}
            placeholder={showingPlaceholder}
            dragOverColumn={dragOverColumn}
            draggedId={draggedId}
            animatedPlaceholderHeight={animatedPlaceholderHeight}
            colRef={(el) => {
              colRefs.current[colId] = el;
            }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />
        ))}
      </div>
    </div>
  );
}
