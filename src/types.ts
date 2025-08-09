export type ItemSize = "small" | "large" | "xlarge" | "xxlarge";

export type Item = {
  id: string;
  content: string;
  color: string;
  size: ItemSize;
};

export type Columns = {
  [key: string]: Item[];
};

export type PlaceholderState = {
  colId: string;
  index: number;
} | null;

declare global {
  interface Window {
    __globalDragOverHandler?: (e: DragEvent) => void;
  }
}
