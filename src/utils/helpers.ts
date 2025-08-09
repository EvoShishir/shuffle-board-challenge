import type { Columns, Item, ItemSize } from "../types";

export const ITEM_HEIGHTS: Record<ItemSize, number> = {
  small: 48,
  large: 80,
  xlarge: 120,
  xxlarge: 160,
};

export const COLORS = [
  "bg-pink-50 border-pink-300",
  "bg-blue-50 border-blue-300",
  "bg-yellow-50 border-yellow-300",
  "bg-green-50 border-green-300",
  "bg-purple-50 border-purple-300",
  "bg-red-50 border-red-300",
  "bg-indigo-50 border-indigo-300",
  "bg-orange-50 border-orange-300",
  "bg-teal-50 border-teal-300",
  "bg-cyan-50 border-cyan-300",
];

export const SIZES: ItemSize[] = ["small", "large", "xlarge", "xxlarge"];

export const getItemHeight = (size: ItemSize): number => ITEM_HEIGHTS[size];

export const generateRandomData = (): Columns => {
  const generateColumn = (startId: number, count: number): Item[] => {
    return Array.from({ length: count }, (_, index) => ({
      id: (startId + index).toString(),
      content: (startId + index).toString(),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: SIZES[Math.floor(Math.random() * SIZES.length)],
    }));
  };

  return {
    column1: generateColumn(1, Math.floor(Math.random() * 2) + 3),
    column2: generateColumn(8, Math.floor(Math.random() * 2) + 3),
  };
};

export const getDragAfterElement = (
  container: HTMLElement | null,
  y: number
): HTMLElement | null => {
  if (!container) return null;

  const draggableElements = [
    ...container.querySelectorAll<HTMLElement>(".draggable:not(.dragging)"),
  ];

  let closest: HTMLElement | null = null;
  let closestOffset = Number.NEGATIVE_INFINITY;

  for (const child of draggableElements) {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closestOffset) {
      closestOffset = offset;
      closest = child;
    }
  }

  return closest;
};

export const findItemPosition = (columns: Columns, itemId: string) => {
  const sourceColId = Object.keys(columns).find((c) =>
    columns[c].some((it) => it.id === itemId)
  );
  const sourceIndex = sourceColId
    ? columns[sourceColId].findIndex((item) => item.id === itemId)
    : -1;

  return { sourceColId, sourceIndex };
};

export const isNewLocation = (
  sourceColId: string | undefined,
  sourceIndex: number,
  targetColId: string,
  targetIndex: number
): boolean => {
  return (
    sourceColId !== targetColId ||
    (sourceColId === targetColId &&
      sourceIndex !== targetIndex &&
      sourceIndex !== targetIndex - 1)
  );
};

export const createRadialGradient = (
  x: number,
  y: number,
  size: number = 900
): string => {
  return `radial-gradient(circle ${
    size / 2
  }px at ${x}px ${y}px, transparent 40%, rgba(0,0,0,0.1) 45%, black 50%)`;
};
