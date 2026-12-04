import { useEffect, useRef, useState } from 'react';

/** Keeps a loading placeholder visible long enough to be noticed on fast requests. */
export function useMinimumVisibleLoading(isLoading: boolean, minimumVisibleMs = 500): boolean {
  const [isVisible, setIsVisible] = useState(false);
  const visibleSince = useRef<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      if (visibleSince.current === null) {
        visibleSince.current = Date.now();
        setIsVisible(true);
      }
      return;
    }

    if (visibleSince.current === null) return;

    const remaining = minimumVisibleMs - (Date.now() - visibleSince.current);
    if (remaining <= 0) {
      visibleSince.current = null;
      setIsVisible(false);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      visibleSince.current = null;
      setIsVisible(false);
    }, remaining);

    return () => window.clearTimeout(timeoutId);
  }, [isLoading, minimumVisibleMs]);

  return isVisible;
}
