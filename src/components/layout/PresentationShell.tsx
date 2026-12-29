import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { site } from '../../content/site';

const PRES_EASE = [0.22, 1, 0.36, 1] as const;

export function PresentationShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const pendingTargetRef = useRef<string | null>(null);

  const scrollToSection = (sectionId: string) => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    const element = document.getElementById(sectionId);
    if (!element) return;
    element.scrollIntoView({ behavior, block: 'start' });
  };

  useEffect(() => {
    if (!pendingTargetRef.current || pathname !== '/present') return;
    const targetId = pendingTargetRef.current;
    pendingTargetRef.current = null;
    const frameId = window.requestAnimationFrame(() => {
      scrollToSection(targetId);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  const handleNavClick = (sectionId: string) => {
    if (pathname !== '/present') {
      pendingTargetRef.current = sectionId;
      navigate('/present');
      return;
    }
    scrollToSection(sectionId);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="ed-presentation-shell"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.32, ease: PRES_EASE }}
      >
        <header className="ed-pres-nav">
          <div className="ed-pres-nav-inner">
            <a
              href="#hero"
              className="ed-pres-brand"
              onClick={(event) => {
                event.preventDefault();
                if (pathname !== '/present') {
                  pendingTargetRef.current = 'hero';
                  navigate('/present');
                  return;
                }
                const behavior: ScrollBehavior = window.matchMedia(
                  '(prefers-reduced-motion: reduce)',
                ).matches
                  ? 'auto'
                  : 'smooth';
                window.scrollTo({ top: 0, behavior });
              }}
            >
              {site.name}
            </a>

            <nav aria-label="Presentation navigation" className="ed-pres-links">
              <a
                href="#selected-work"
                onClick={(event) => {
                  event.preventDefault();
                  handleNavClick('selected-work');
                }}
              >
                Work
              </a>
              <a
                href="#about"
                onClick={(event) => {
                  event.preventDefault();
                  handleNavClick('about');
                }}
              >
                About
              </a>
              <a
                href="#experience"
                onClick={(event) => {
                  event.preventDefault();
                  handleNavClick('experience');
                }}
              >
                Experience
              </a>
              <a
                href={site.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ed-pres-resume-link"
              >
                Resume PDF ↗
              </a>
              <Link to="/" className="ed-pres-figma-link">
                Open in Figma ↗
              </Link>
            </nav>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="ed-pres-main outline-none">
          {children}
        </main>
      </motion.div>
    </MotionConfig>
  );
}
