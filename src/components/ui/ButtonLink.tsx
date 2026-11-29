import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx';

type Variant = 'primary' | 'secondary' | 'onRed';

const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-6 text-ui font-medium transition-colors duration-150 active:translate-y-px';

const variants: Record<Variant, string> = {
  primary: 'bg-red text-cream hover:bg-red-deep',
  secondary: 'border-[1.5px] border-ink text-ink hover:bg-ink hover:text-cream',
  // For use on red surfaces (sidebar, mobile menu, profile card).
  onRed: 'bg-cream text-red hover:bg-paper active:bg-sand',
};

type ButtonLinkProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
} & (
  | { to: string; href?: never; download?: never; targetBlank?: never }
  | { href: string; to?: never; download?: boolean; targetBlank?: boolean }
);

/** A link that looks like a button: router link for pages, plain anchor for files. */
export function ButtonLink({
  variant = 'primary',
  className,
  children,
  to,
  href,
  download,
  targetBlank,
}: ButtonLinkProps) {
  const classes = cx(base, variants[variant], className);
  if (to !== undefined) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      download={download}
      target={targetBlank ? '_blank' : undefined}
      rel={targetBlank ? 'noopener noreferrer' : undefined}
      className={classes}
    >
      {children}
    </a>
  );
}
