import type { ReactNode } from 'react';

/** Page-level h1. Focused by useRouteEffects after navigation. */
export function PageHeading({ children }: { children: ReactNode }) {
  return (
    <h1 data-page-heading tabIndex={-1} className="text-h1 font-semibold text-ink outline-none">
      {children}
    </h1>
  );
}
