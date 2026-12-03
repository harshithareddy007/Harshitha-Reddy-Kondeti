import { BehanceIcon, GitHubIcon, LinkedInIcon, MailIcon } from '../icons';
import { site, type SocialLink } from '../../content/site';
import { cx } from '../../lib/cx';

const icons: Record<SocialLink['id'], typeof MailIcon> = {
  email: MailIcon,
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  behance: BehanceIcon,
};

/** Icon links for use on red surfaces. */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cx('flex gap-2', className)}>
      {site.socials.map(({ id, label, href }) => {
        const Icon = icons[id];
        const external = id !== 'email';
        return (
          <li key={id}>
            <a
              href={href}
              aria-label={external ? `${label} (opens in a new tab)` : label}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="grid size-11 place-items-center rounded-control text-cream transition-colors duration-150 hover:bg-cream hover:text-red"
            >
              <Icon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
