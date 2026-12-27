import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PageHeading } from '../components/ui/PageHeading';

const experiences = [
  {
    role: 'UI/UX Design Intern',
    company: 'Student Forge',
    mode: 'In person',
    duration: 'June – August 2026',
    description:
      'Contributed to Ruchi Katha, Forge Digital Technologies and SF Events through hands-on product and website design work.',
    details: [
      'Worked across user research, personas, sitemaps, user flows, edge cases, wireframes and high-fidelity UI; contributed to design systems.',
      'Collaborated with developers on design handoff and implementation discussions.',
      'Presented design work and conducted a beginner Figma session.',
    ],
    featured: true,
  },
  {
    role: 'UI/UX Design Intern',
    company: 'DecodeLabs',
    mode: 'Remote',
    duration: 'June – July 2026',
    description:
      'Practical UI/UX design tasks focused on understanding user needs and service experiences.',
    details: [
      'Created empathy maps and blueprints.',
      'Developed style tiles, visual identity concepts and design systems.',
      'Designed high-fidelity interfaces and prototypes using Figma.',
    ],
    featured: false,
  },
  {
    role: 'UI/UX Intern',
    company: 'Cognifyz Technologies',
    mode: 'Remote',
    duration: 'November – December 2025',
    description:
      'An early learning experience that helped me become comfortable with Figma, understand its tools and begin exploring interface design.',
    details: [
      'Designed user flows and mobile interface layouts.',
      'Applied usability principles and collaborated on translating design specifications into functional components.',
    ],
    featured: false,
  },
];

export function Experience() {
  const timelineRef = useRef<HTMLOListElement>(null);
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);

  useEffect(() => {
    const items = timelineRef.current?.querySelectorAll<HTMLElement>('.experience-timeline-item');
    if (!items) return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const desktopScroller = document.querySelector<HTMLElement>('[data-page-scroll]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        root: desktopScroller,
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.12,
      },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktopScroller = document.querySelector<HTMLElement>('[data-page-scroll]');
    const timeline = timelineRef.current;
    if (!timeline) return;

    const updateIndicator = () => {
      const scrollTop = desktopScroller ? desktopScroller.scrollTop : window.scrollY;
      const scrollHeight = desktopScroller ? desktopScroller.scrollHeight : document.documentElement.scrollHeight;
      const clientHeight = desktopScroller ? desktopScroller.clientHeight : window.innerHeight;
      const maxScroll = scrollHeight - clientHeight;

      setShowScrollIndicator(maxScroll > 1 && scrollTop < maxScroll - 2);
    };

    desktopScroller?.addEventListener('scroll', updateIndicator, { passive: true });
    window.addEventListener('scroll', updateIndicator, { passive: true });
    window.addEventListener('resize', updateIndicator);

    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(timeline);
    if (desktopScroller) resizeObserver.observe(desktopScroller);

    updateIndicator();
    return () => {
      desktopScroller?.removeEventListener('scroll', updateIndicator);
      window.removeEventListener('scroll', updateIndicator);
      window.removeEventListener('resize', updateIndicator);
      resizeObserver.disconnect();
    };
  }, []);

  const scrollDown = () => {
    const desktopScroller = document.querySelector<HTMLElement>('[data-page-scroll]');
    const scrollTarget = desktopScroller;
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    const distance = (scrollTarget ? scrollTarget.clientHeight : window.innerHeight) * 0.75;

    if (scrollTarget) {
      scrollTarget.scrollBy({ top: distance, behavior });
    } else {
      window.scrollBy({ top: distance, behavior });
    }
  };

  return (
    <>
      <section
        id="experience-page"
        data-workspace-page-layers
        className="experience-page mx-auto w-full"
      >
        <header
          id="experience-header"
          data-workspace-layer
          data-workspace-layer-label="Header"
          className="max-w-[62ch]"
        >
          <PageHeading id="experience-heading" layerLabel="Section Heading" level={2}>
            Experience
          </PageHeading>
          <p
            id="experience-description"
            data-workspace-layer
            data-workspace-layer-label="Description"
            className="mt-5 text-lead text-ink-muted"
          >
            Hands-on design work and early experiences that shaped how I approach UI/UX.
          </p>
        </header>

        <ol
          ref={timelineRef}
          id="experience-timeline"
          data-workspace-layer
          data-workspace-layer-label="Timeline"
          className="experience-timeline mt-12 md:mt-16"
        >
          {experiences.map((experience) => {
            const layerId = `experience-${experience.company.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
            return (
              <li
                key={experience.company}
                id={layerId}
                data-workspace-layer
                data-workspace-layer-label={`${experience.role} — ${experience.company}`}
                className={`experience-timeline-item${experience.featured ? ' experience-timeline-item-featured' : ''}`}
              >
                <div className="experience-timeline-rail" aria-hidden="true">
                  <span className="experience-timeline-marker" />
                  <span className="experience-timeline-line" />
                </div>

                <article className="experience-entry">
                  <div className="experience-entry-heading">
                    <div className="experience-reveal experience-entry-title">
                      <h2
                        id={`${layerId}-role`}
                        data-workspace-layer
                        data-workspace-layer-label={experience.role}
                        className="text-h3 font-semibold text-ink"
                      >
                        {experience.role}
                      </h2>
                      <div className="experience-company-line mt-1">
                        <p
                          id={`${layerId}-company`}
                          data-workspace-layer
                          data-workspace-layer-label={experience.company}
                          className="text-lead font-medium text-red"
                        >
                          {experience.company}
                        </p>
                        <span className="experience-mode">{experience.mode}</span>
                      </div>
                    </div>
                    <p
                      id={`${layerId}-duration`}
                      data-workspace-layer
                      data-workspace-layer-label={experience.duration}
                      className="experience-reveal experience-entry-duration text-ui font-medium text-ink-muted"
                    >
                      {experience.duration}
                    </p>
                  </div>

                  <div
                    id={`${layerId}-details`}
                    data-workspace-layer
                    data-workspace-layer-label="Details"
                    className="experience-reveal experience-entry-copy mt-4 max-w-[68ch] text-ui leading-relaxed text-ink-muted"
                  >
                    <p id={`${layerId}-summary`} data-workspace-layer data-workspace-layer-label="Summary">
                      {experience.description}
                    </p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5">
                      {experience.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </section>

      {createPortal(
        <button
          type="button"
          aria-label="Scroll down"
          aria-hidden={!showScrollIndicator}
          disabled={!showScrollIndicator}
          onClick={scrollDown}
          className={`experience-scroll-indicator${showScrollIndicator ? ' is-visible' : ''}`}
        >
          <svg
            className="experience-scroll-indicator-arrow"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path d="M12 5v14m-7-7 7 7 7-7" />
          </svg>
        </button>,
        document.body,
      )}
    </>
  );
}
