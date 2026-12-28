import { useEffect, useState } from 'react';

export type DayNightMode = 'day' | 'night';

export function getLocalDayNightMode(date: Date = new Date()): DayNightMode {
  const hour = date.getHours();
  return hour >= 6 && hour < 18 ? 'day' : 'night';
}

function getMsUntilNextBoundary(date: Date = new Date()): number {
  const next = new Date(date.getTime());
  const hour = date.getHours();

  if (hour < 6) {
    next.setHours(6, 0, 0, 150);
  } else if (hour < 18) {
    next.setHours(18, 0, 0, 150);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(6, 0, 0, 150);
  }

  return Math.max(1000, next.getTime() - date.getTime());
}

/**
 * Automatically follows the visitor's local time (day: 06:00-18:00, night: otherwise)
 * and syncs the root `dark` class so the entire app theme stays aligned.
 */
export function useDayNightMode(): DayNightMode {
  const [mode, setMode] = useState<DayNightMode>(() => getLocalDayNightMode());

  useEffect(() => {
    const applyRootClass = (current: DayNightMode) => {
      document.documentElement.classList.toggle('dark', current === 'night');
      document.documentElement.style.colorScheme = current === 'night' ? 'dark' : 'light';
    };

    const syncMode = () => {
      const next = getLocalDayNightMode();
      applyRootClass(next);
      setMode((prev) => (prev === next ? prev : next));
    };

    let timeoutId: number;
    const scheduleBoundaryCheck = () => {
      timeoutId = window.setTimeout(() => {
        syncMode();
        scheduleBoundaryCheck();
      }, getMsUntilNextBoundary());
    };

    syncMode();
    scheduleBoundaryCheck();

    const intervalId = window.setInterval(syncMode, 60_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncMode();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return mode;
}
