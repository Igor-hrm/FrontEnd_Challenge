import { useEffect, useState } from 'react';

export function useDelayedLoading(isLoading: boolean, delay = 500): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsVisible(false);
      return;
    }

    const timeoutId = window.setTimeout(() => setIsVisible(true), delay);
    return () => window.clearTimeout(timeoutId);
  }, [delay, isLoading]);

  return isVisible;
}
