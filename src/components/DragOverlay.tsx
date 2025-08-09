import React from "react";

interface DragOverlayProps {
  darkOverlayRef: React.RefObject<HTMLDivElement | null>;
  draggedId: string | null;
}

export const DragOverlay: React.FC<DragOverlayProps> = ({
  darkOverlayRef,
  draggedId,
}) => {
  return (
    <div
      ref={darkOverlayRef}
      className="pointer-events-none fixed inset-0 z-40 transition-opacity duration-150 ease-out"
      style={{
        display: draggedId ? "block" : "none",
        opacity: draggedId ? 0.7 : 0,
        background: "rgba(0, 0, 0, 0.7)",
      }}
    />
  );
};
