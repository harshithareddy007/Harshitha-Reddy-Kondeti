import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { titleFor } from '../content/site';

/**
 * On each page change: update the document title, reset scroll (except on
 * browser Back/Forward) and move focus to the page heading so keyboard and
 * screen-reader users land at the top of the new content.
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
    document.title = titleFor(pathname);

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
