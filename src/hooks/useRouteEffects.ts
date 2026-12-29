import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Keep the Figma-inspired document title and manage scroll/focus transitions
 * on route changes.
 */
export function useRouteEffects({
  preserveCanvasScroll = false,
}: {
  preserveCanvasScroll?: boolean;
} = {}) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    document.title = 'Portfolio – Figma';

    const changed = previous.current !== null && previous.current !== pathname;
    if (changed) {
      if (!preserveCanvasScroll && navigationType !== 'POP') {
        window.scrollTo({ top: 0, left: 0 });
        document.querySelector<HTMLElement>('[data-page-scroll]')?.scrollTo({ top: 0, left: 0 });
      }
      if (!preserveCanvasScroll) {
        document.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true });
      }
    }
    previous.current = pathname;
  }, [pathname, navigationType, preserveCanvasScroll]);
}
