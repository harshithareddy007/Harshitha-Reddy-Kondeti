/**
 * All site copy and facts live here, sourced from the resume.
 * Edit this file to update the site; components never hard-code content.
 */
import { projects } from './projects';

export interface NavItem {
  label: string;
  to: string;
}

export interface SocialLink {
  id: 'email' | 'linkedin' | 'github' | 'behance';
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  profileName: string;
  firstName: string;
  role: string;
  location: string;
  about: string[];
  tools: string[];
  nav: NavItem[];
  socials: SocialLink[];
  /** Public path for the profile photograph. */
  photo: string;
  /** Public path for the resume PDF. */
  resumeUrl: string;
  /** Deployed production URL used by the Share dialog. */
  portfolioUrl: string;
}

export const site: SiteConfig = {
  name: 'Harshitha Reddy Kondeti',
  profileName: 'Harshitha Reddy Kondeti',
  firstName: 'Harshitha',
  role: 'UI/UX Designer',
  location: 'Hyderabad, India',
  about: [
    'Third-year CSE student with a knack for problem-solving and DSA.',
    'Tech-minded, creatively curious, and always exploring new ways to make things work better.',
    'Somewhere between logic and creativity, I found my love for design.',
  ],
  tools: ['Figma', 'FigJam', 'Miro', 'Canva'],
  nav: [
    { label: 'Projects', to: '/projects' },
    { label: 'Experience', to: '/experience' },
    { label: 'Contact', to: '/contact' },
  ],
  socials: [
    { id: 'email', label: 'Email', href: 'mailto:kondetiharshithareddy@gmail.com' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/harshitha-reddy-kondeti' },
    { id: 'github', label: 'GitHub', href: 'https://github.com/harshithareddy007' },
    { id: 'behance', label: 'Behance', href: 'https://www.behance.net/harshithareddyy' },
  ],
  photo: '/images/profile.jpg',
  resumeUrl: '/resume.pdf',
  portfolioUrl: 'https://example.com/portfolio',
};

export function titleFor(pathname: string): string {
  if (pathname === '/') return `${site.name} - ${site.role}`;
  const project = projects.find(({ slug }) => pathname === `/projects/${slug}`);
  if (project) return `${project.title} - ${site.name}`;
  const match = site.nav.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  return match ? `${match.label} - ${site.name}` : `Page not found - ${site.name}`;
}
