import { Profile } from './Profile';
import { SocialLinks } from './SocialLinks';

/** Persistent profile panel from the wireframe. Desktop only (lg and up). */
export function Sidebar() {
  return (
    <aside
      aria-label="Profile"
      className="home-sidebar on-red hidden flex-col justify-between gap-12 border-r border-cream-soft/30 bg-red p-8 text-cream lg:fixed lg:left-0 lg:top-0 lg:z-30 lg:flex lg:h-dvh xl:p-10"
    >
      <Profile compact />
      <SocialLinks className="-ml-3" />
    </aside>
  );
}
