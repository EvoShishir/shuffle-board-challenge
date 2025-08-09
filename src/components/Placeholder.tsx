import React from "react";

interface PlaceholderProps {
  height: number;
}

export const Placeholder: React.FC<PlaceholderProps> = ({ height }) => {
  return (
    <div
      className="mb-3 rounded-lg border-2 border-blue-300 bg-blue-50 transition-all duration-300 ease-out"
      style={{ height: `${height}px` }}
    />
  );
};
