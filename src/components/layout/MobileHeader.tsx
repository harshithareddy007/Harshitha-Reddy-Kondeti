import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../../content/site';
import { MenuIcon } from '../icons';
import { MobileMenu } from './MobileMenu';
import { TopNav } from './TopNav';

/**
 * Header for screens below lg, where the sidebar is hidden.
 * Tablet (md): name plus inline tabs. Mobile: name plus a Menu button.
 */
export function MobileHeader({ isHome = false }: { isHome?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <header className={`sticky top-0 z-30 border-b border-line bg-cream pt-[env(safe-area-inset-top)] lg:hidden${isHome ? ' home-mobile-header' : ''}`}>
      <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8 md:h-[72px]">
        <Link
          to="/"
          aria-label={site.name}
          className="min-w-0 truncate rounded-control text-h3 font-semibold"
        >
          <span className="mobile-header-name-full">{site.name}</span>
          <span className="mobile-header-name-short">{site.firstName}</span>
        </Link>

        <TopNav className="hidden md:block" />

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-haspopup="dialog"
          className="-mr-2 flex min-h-11 items-center gap-2 rounded-control px-3 text-ui font-medium transition-colors duration-150 hover:bg-sand md:hidden"
        >
          <MenuIcon />
          Menu
        </button>
      </div>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </header>
  );
}
