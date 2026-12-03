import { NavLink } from 'react-router-dom';
import { site } from '../../content/site';
import { cx } from '../../lib/cx';

/** Primary navigation for the Projects, Experience and Contact routes. */
export function TopNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Primary" className={cx('primary-nav w-fit', className)}>
      <ul className="flex items-center gap-6 sm:gap-8">
        {site.nav.map(({ label, to }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to !== '/projects'}
              className={({ isActive }) =>
                cx(
                  'inline-flex min-h-11 items-center text-ui font-medium text-ink transition-colors duration-150 hover:text-red',
                  isActive && 'text-red',
                )
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
