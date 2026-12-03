import { Outlet, useLocation } from 'react-router-dom';
import { useRouteEffects } from '../../hooks/useRouteEffects';
import { Noise } from '../effects/Noise';
import { MobileHeader } from './MobileHeader';
import { Sidebar } from './Sidebar';
import { SkipLink } from './SkipLink';
import { TopNav } from './TopNav';

/**
 * The persistent frame from the wireframe: profile sidebar on the left,
 * tabs on top, page content below. Only the content swaps between pages.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isExperience = pathname === '/experience';
  const isContact = pathname === '/contact';
  useRouteEffects();

  return (
    <>
      <SkipLink />
      <div className={`min-h-dvh lg:grid lg:h-dvh lg:grid-cols-[minmax(16rem,25vw)_minmax(0,1fr)] lg:overflow-hidden${isHome ? ' home-viewport' : ''}`}>
        <Sidebar />

        <div
          data-page-scroll
          className={`app-main-column min-w-0${isHome ? ' home-main' : ' lg:h-dvh lg:overflow-y-auto'}${isExperience ? ' experience-scroll-container' : ''}`}
        >
          {isHome && <Noise />}
          <MobileHeader isHome={isHome} />

          <div className={`sticky top-0 z-20 hidden h-[72px] items-center justify-start border-b border-line bg-cream px-12 lg:flex xl:px-16${isHome ? ' home-desktop-nav' : ''}`}>
            <TopNav />
          </div>

          <main id="main" tabIndex={-1} className={isHome ? 'home-main-content outline-none' : 'outline-none'}>
            <div
              key={pathname}
              className={`animate-page-in px-5 py-12 sm:px-8 md:py-16 lg:px-12 lg:py-24 xl:px-16${isHome ? ' home-page-padding' : ''}${isExperience ? ' experience-page-padding' : ''}${isContact ? ' contact-page-padding' : ''}`}
            >
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
