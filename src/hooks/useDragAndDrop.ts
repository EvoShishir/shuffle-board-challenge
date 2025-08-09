import { useState, useRef, useCallback } from "react";
import type { Columns, PlaceholderState } from "../types";
import {
  getDragAfterElement,
  findItemPosition,
  isNewLocation,
  getItemHeight,
  createRadialGradient,
} from "../utils/helpers";

export const useDragAndDrop = (
  columns: Columns,
  setColumns: (columns: Columns) => void
) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [placeholder, setPlaceholder] = useState<PlaceholderState>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [placeholderHeight, setPlaceholderHeight] = useState<number>(0);
  const [animatedPlaceholderHeight, setAnimatedPlaceholderHeight] =
    useState<number>(0);
  const [showingPlaceholder, setShowingPlaceholder] =
    useState<PlaceholderState>(null);

  const colRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const darkOverlayRef = useRef<HTMLDivElement | null>(null);

  const createDragImage = useCallback(
    (element: HTMLElement, e: React.DragEvent) => {
      const dragImage = element.cloneNode(true) as HTMLElement;
      const rect = element.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(element);

      dragImage.style.position = "absolute";
      dragImage.style.top = "-2000px";
      dragImage.style.left = "-2000px";
      dragImage.style.width = `${rect.width}px`;
      dragImage.style.height = `${rect.height}px`;
      dragImage.style.boxSizing = computedStyle.boxSizing;
      dragImage.style.padding = computedStyle.padding;
      dragImage.style.margin = "0";
      dragImage.style.border = computedStyle.border;
      dragImage.style.borderRadius = computedStyle.borderRadius;
      dragImage.style.backgroundColor = computedStyle.backgroundColor;
      dragImage.style.fontSize = computedStyle.fontSize;
      dragImage.style.fontWeight = computedStyle.fontWeight;
      dragImage.style.color = computedStyle.color;
      dragImage.style.display = computedStyle.display;
      dragImage.style.alignItems = computedStyle.alignItems;
      dragImage.style.justifyContent = computedStyle.justifyContent;
      dragImage.style.transform = "rotate(2deg)";
      dragImage.style.opacity = "1";
      dragImage.style.pointerEvents = "none";
      dragImage.style.zIndex = "1000";
      dragImage.style.transition = "transform 0.1s ease-out";

      document.body.appendChild(dragImage);
      void dragImage.offsetHeight;

      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      e.dataTransfer.setDragImage(dragImage, clickX, clickY);

      setTimeout(() => {
        if (document.body.contains(dragImage)) {
          document.body.removeChild(dragImage);
        }
      }, 100);
    },
    []
  );

  const updateDarkOverlay = useCallback((x: number, y: number) => {
    if (darkOverlayRef.current) {
      const el = darkOverlayRef.current;
      el.style.maskImage = createRadialGradient(x, y);
    }
  }, []);

  const showDarkOverlay = useCallback((x: number, y: number) => {
    if (darkOverlayRef.current) {
      const el = darkOverlayRef.current;
      el.style.opacity = "0";
      el.style.display = "block";
      el.style.maskImage = createRadialGradient(x, y);
      requestAnimationFrame(() => (el.style.opacity = "0.7"));
    }
  }, []);

  const hideDarkOverlay = useCallback(() => {
    if (darkOverlayRef.current) {
      const el = darkOverlayRef.current;
      el.style.opacity = "0";
      setTimeout(() => (el.style.display = "none"), 200);
    }
  }, []);

  const handleDragStart = useCallback(
    (e: React.DragEvent, id: string) => {
      setDraggedId(id);
      e.dataTransfer.setData("text/plain", id);
      e.dataTransfer.effectAllowed = "move";

      const draggedItem = Object.values(columns)
        .flat()
        .find((item) => item.id === id);
      if (draggedItem) {
        setPlaceholderHeight(getItemHeight(draggedItem.size));
      }

      createDragImage(e.currentTarget as HTMLElement, e);
      showDarkOverlay(e.clientX, e.clientY);

      const handleGlobalDragOver = (e: DragEvent) => {
        updateDarkOverlay(e.clientX, e.clientY);
      };

      document.addEventListener("dragover", handleGlobalDragOver);
      window.__globalDragOverHandler = handleGlobalDragOver;
    },
    [columns, createDragImage, showDarkOverlay, updateDarkOverlay]
  );

  const handleDragEnd = useCallback(() => {
    setDraggedId(null);
    setPlaceholder(null);
    setDragOverColumn(null);
    setPlaceholderHeight(0);
    setAnimatedPlaceholderHeight(0);
    setShowingPlaceholder(null);

    const globalHandler = window.__globalDragOverHandler;
    if (globalHandler) {
      document.removeEventListener("dragover", globalHandler);
      delete window.__globalDragOverHandler;
    }

    hideDarkOverlay();
  }, [hideDarkOverlay]);

  const handleDragOver = useCallback(
    (e: React.DragEvent, colId: string) => {
      e.preventDefault();
      setDragOverColumn(colId);

      const colEl = colRefs.current[colId];
      const afterEl = getDragAfterElement(colEl, e.clientY);
      const draggableEls = colEl
        ? Array.from(colEl.querySelectorAll<HTMLElement>(".draggable"))
        : [];
      const index = afterEl
        ? draggableEls.indexOf(afterEl)
        : draggableEls.length;

      const { sourceColId, sourceIndex } = findItemPosition(
        columns,
        draggedId || ""
      );

      if (draggedId && isNewLocation(sourceColId, sourceIndex, colId, index)) {
        setPlaceholder((prev) =>
          prev?.colId !== colId || prev?.index !== index
            ? { colId, index }
            : prev
        );
      } else {
        setPlaceholder(null);
      }

      updateDarkOverlay(e.clientX, e.clientY);
    },
    [columns, draggedId, updateDarkOverlay]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent, colId: string) => {
      e.preventDefault();
      const id = draggedId ?? e.dataTransfer.getData("text/plain");
      if (!id) return;

      const { sourceColId } = findItemPosition(columns, id);
      if (!sourceColId) return;

      const moved = columns[sourceColId].find((it) => it.id === id)!;
      const originalSourceIndex = columns[sourceColId].findIndex(
        (item) => item.id === id
      );
      const targetIndex =
        placeholder && placeholder.colId === colId
          ? placeholder.index
          : columns[colId].length;

      if (sourceColId === colId) {
        // If no placeholder is shown, it means we're dropping at the original position
        if (!placeholder) {
          return; // Don't move the item at all
        }

        const newColumn = [...columns[colId]];
        const sourceIndex = newColumn.findIndex((item) => item.id === id);
        newColumn.splice(sourceIndex, 1);
        const adjustedTargetIndex =
          sourceIndex < targetIndex ? targetIndex - 1 : targetIndex;
        newColumn.splice(adjustedTargetIndex, 0, moved);
        setColumns({ ...columns, [colId]: newColumn });
      } else {
        const newSource = columns[sourceColId].filter((it) => it.id !== id);
        const newTarget = [...columns[colId]];
        newTarget.splice(targetIndex, 0, moved);
        setColumns({
          ...columns,
          [sourceColId]: newSource,
          [colId]: newTarget,
        });
      }

      setDraggedId(null);
      setPlaceholder(null);
      setDragOverColumn(null);
      setPlaceholderHeight(0);
      setAnimatedPlaceholderHeight(0);
      setShowingPlaceholder(null);
      hideDarkOverlay();
    },
    [columns, draggedId, placeholder, setColumns, hideDarkOverlay]
  );

  return {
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
  };
};
