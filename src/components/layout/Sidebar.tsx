import { Profile } from './Profile';
import { SocialLinks } from './SocialLinks';

/** Persistent profile panel from the wireframe. Desktop only (lg and up). */
export function Sidebar({ isHome = false }: { isHome?: boolean }) {
  return (
    <aside
      aria-label="Profile"
      className={`on-red hidden flex-col justify-between gap-12 border-r border-cream-soft/30 bg-red p-8 text-cream lg:sticky lg:top-0 lg:flex lg:h-dvh lg:self-start xl:p-10${isHome ? ' home-sidebar' : ' overflow-y-auto'}`}
    >
      <Profile compact={isHome} />
      <SocialLinks className="-ml-3" />
    </aside>
  );
}
