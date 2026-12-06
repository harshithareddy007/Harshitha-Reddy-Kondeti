import type { ReactNode } from 'react';

/** Page heading; use level 2 when rendering an existing page inside the canvas. */
export function PageHeading({
  children,
  level = 1,
}: {
  children: ReactNode;
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? 'h1' : 'h2';

  return (
    <Heading
      {...(level === 1 ? { 'data-page-heading': true, tabIndex: -1 } : {})}
      className="text-h1 font-semibold text-ink outline-none"
    >
      {children}
    </Heading>
  );
}
