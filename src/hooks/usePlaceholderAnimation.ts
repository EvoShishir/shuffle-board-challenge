import { useEffect, useRef } from "react";
import type { PlaceholderState } from "../types";

export const usePlaceholderAnimation = (
  placeholder: PlaceholderState,
  placeholderHeight: number,
  setAnimatedPlaceholderHeight: (height: number) => void,
  setShowingPlaceholder: (placeholder: PlaceholderState) => void
) => {
  const previousPlaceholder = useRef<PlaceholderState>(null);
  const shrinkTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear any existing shrink timer
    if (shrinkTimer.current) {
      clearTimeout(shrinkTimer.current);
      shrinkTimer.current = null;
    }

    if (placeholder && placeholderHeight > 0) {
      // New placeholder appearing - expand animation
      setShowingPlaceholder(placeholder);
      setAnimatedPlaceholderHeight(0);
      const expandTimer = setTimeout(() => {
        setAnimatedPlaceholderHeight(placeholderHeight);
      }, 10);

      previousPlaceholder.current = placeholder;
      return () => clearTimeout(expandTimer);
    } else if (previousPlaceholder.current && !placeholder) {
      // Placeholder disappearing - shrink animation
      // Keep showing the previous placeholder while animating
      shrinkTimer.current = setTimeout(() => {
        setAnimatedPlaceholderHeight(0);
        // After animation completes, hide the placeholder
        setTimeout(() => {
          setShowingPlaceholder(null);
          previousPlaceholder.current = null;
        }, 300); // Match the CSS transition duration
      }, 10);
    } else {
      // No placeholder at all
      setAnimatedPlaceholderHeight(0);
      setShowingPlaceholder(null);
      previousPlaceholder.current = null;
    }
  }, [
    placeholder,
    placeholderHeight,
    setAnimatedPlaceholderHeight,
    setShowingPlaceholder,
  ]);
};
