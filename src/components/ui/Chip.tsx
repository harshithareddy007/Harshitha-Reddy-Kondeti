import type { ReactNode } from 'react';

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line-strong px-4 py-1.5 text-ui text-ink">
      {children}
    </span>
  );
}
