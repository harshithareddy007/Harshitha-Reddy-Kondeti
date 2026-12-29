import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { site } from '../content/site';

const PRES_EASE = [0.22, 1, 0.36, 1] as const;

const SELECTED_PROJECTS = [
  {
    id: 'project-substack',
    layerLabel: 'Substack Android Redesign',
    index: '01',
    tag: 'MOBILE UX · BEHANCE',
    title: 'Substack Android Redesign',
    description:
      'Mobile reader experience redesign (Profile, Offline Downloads, Saved, Audio/Video controls)',
    cta: 'Behance Case Study ↗',
    href: 'https://www.behance.net/gallery/260527051/Substack-Android-Redesigning-the-Reader-Experience',
    external: true,
    slotLabel: 'Android Reader Screens',
  },
  {
    id: 'project-hyd-youth',
    layerLabel: 'HYD Youth Visual System',
    index: '02',
    tag: 'IDENTITY & PRINT · APPROVED',
    title: 'HYD Youth Visual System',
    description: 'Approved 3×6 ft event standee, digital PDF brochure & identity system',
    cta: 'Case Study ↗',
    href: '/projects/product-design',
    external: false,
    slotLabel: 'Standee & Brochure Preview',
  },
  {
    id: 'project-paytm-kit',
    layerLabel: 'Paytm Everyday Carry & Desk Kit',
    index: '03',
    tag: 'INDUSTRIAL & UI CONCEPT',
    title: 'Paytm Everyday Carry & Desk Kit',
    description: 'Minimalist card holder, desk mat, walnut pen holder & cap',
    cta: 'Project ↗',
    href: '/projects/interface-exploration',
    external: false,
    slotLabel: 'Desk Kit Renders',
  },
] as const;

const WHY_STATEMENTS = [
  {
    id: 'why-curiosity',
    num: '01',
    text: 'Curiosity for how things work',
  },
  {
    id: 'why-problem-solving',
    num: '02',
    text: 'Love for problem-solving',
  },
  {
    id: 'why-exploration',
    num: '03',
    text: 'Creative exploration',
  },
] as const;

const EXPERIENCE_ROWS = [
  {
    id: 'exp-student-forge',
    role: 'UI/UX Design Intern',
    org: 'Student Forge',
    type: 'Offline Internship',
    impact: 'Wireframing, user flows, and interface design across real product sprints.',
  },
  {
    id: 'exp-decode-labs',
    role: 'UI/UX Design Intern',
    org: 'Decode Labs',
    type: 'Online Internship',
    impact: 'UI exploration, prototyping, and refining user-facing screens remotely.',
  },
  {
    id: 'exp-hyd-youth',
    role: 'Volunteer Designer',
    org: 'HYD Youth',
    type: '2026',
    impact: 'Designed an approved 3×6 ft event standee, digital PDF brochure, and visual identity.',
  },
] as const;

const TOOLKIT_ITEMS = [
  'Figma',
  'Figma Make',
  'Wireframing',
  'Prototyping',
  'User Flows',
  'Design Systems',
  'Usability Testing',
  'Visual Design',
  'React',
  'HTML / CSS',
] as const;

const emailHref = site.socials.find(({ id }) => id === 'email')?.href ?? 'mailto:';
const linkedinHref = site.socials.find(({ id }) => id === 'linkedin')?.href ?? 'https://linkedin.com';

export function Home({ presenting = false }: { presenting?: boolean } = {}) {
  const revealProps = (delay = 0) =>
    presenting
      ? {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.1 },
          transition: { duration: 0.48, delay, ease: PRES_EASE },
        }
      : { initial: false as const };

  const heroEnterProps = (delay = 0) =>
    presenting
      ? {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.48, delay, ease: PRES_EASE },
        }
      : { initial: false as const };

  const scrollToSelectedWork = () => {
    const scroller = document.querySelector<HTMLElement>('[data-page-scroll]');
    const target = document.getElementById('selected-work');
    if (!target) return;

    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';

    if (scroller) {
      const scrollerRect = scroller.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = Math.max(0, scroller.scrollTop + (targetRect.top - scrollerRect.top) - 24);
      scroller.scrollTo({ top: nextTop, behavior });
      return;
    }

    target.scrollIntoView({ behavior, block: 'start' });
  };

  return (
    <div
      id="portfolio-page-layers"
      className="ed-portfolio"
      data-workspace-layer
      data-workspace-layer-label="Portfolio"
      data-workspace-page-layers
    >
      {/* 1. Hero */}
      <section
        id="hero"
        className="ed-section ed-hero"
        data-workspace-layer
        data-workspace-layer-label="Hero"
        data-workspace-section
      >
        <motion.div className="ed-hero-status-row" {...heroEnterProps(0)}>
          <div
            id="hero-availability"
            className="ed-status-pill"
            data-workspace-layer
            data-workspace-layer-label="Availability"
          >
            <span className="ed-pulse-dot" aria-hidden="true" />
            <span>Open to UI/UX Internships · Hyderabad</span>
          </div>
          <span
            id="hero-year"
            className="ed-hero-year"
            data-workspace-layer
            data-workspace-layer-label="Portfolio ’26"
          >
            Portfolio &rsquo;26
          </span>
        </motion.div>

        <div className="ed-hero-stage">
          <div className="ed-hero-copy">
            <motion.h1
              id="main-introduction-headline"
              className="ed-hero-headline"
              data-workspace-layer
              data-workspace-layer-label="I design interfaces that feel calm, clear, and obvious."
              data-page-heading
              tabIndex={-1}
              {...heroEnterProps(0.06)}
            >
              I design interfaces that feel calm, clear, and obvious.
            </motion.h1>

            <motion.p
              id="hero-intro"
              className="ed-hero-intro"
              data-workspace-layer
              data-workspace-layer-label="Introduction"
              {...heroEnterProps(0.12)}
            >
              UI/UX designer &amp; B.Tech student turning complex flows into intuitive digital
              products&mdash;from first sketch to frontend code.
            </motion.p>

            <motion.div className="ed-hero-actions" {...heroEnterProps(0.18)}>
              <button
                type="button"
                className="ed-hero-cta"
                onClick={scrollToSelectedWork}
              >
                View Selected Work ↓
              </button>
            </motion.div>
          </div>

          <motion.div
            id="hero-portrait"
            className="ed-portrait-frame"
            data-workspace-layer
            data-workspace-layer-label="Portrait"
            {...heroEnterProps(0.14)}
          >
            <img
              src={site.photo}
              alt={site.name}
              className="ed-portrait-img"
            />
          </motion.div>
        </div>
      </section>

      {/* 2. Selected Work */}
      <motion.section
        id="selected-work"
        className="ed-section ed-work"
        aria-labelledby="selected-work-heading"
        data-workspace-layer
        data-workspace-layer-label="Selected Work"
        data-workspace-section
        {...revealProps(0)}
      >
        <header className="ed-section-header">
          <h2
            id="selected-work-heading"
            className="ed-section-title"
            data-workspace-layer
            data-workspace-layer-label="Heading"
          >
            Selected Work
          </h2>
          <span className="ed-section-kicker">03 Projects</span>
        </header>

        <div
          id="selected-work-cards"
          className="ed-project-list"
          data-workspace-layer
          data-workspace-layer-label="Project Cards"
        >
          {SELECTED_PROJECTS.map((project, index) => (
            <motion.article
              key={project.id}
              id={project.id}
              className="ed-project-card"
              data-workspace-layer
              data-workspace-layer-label={project.layerLabel}
              {...revealProps(index * 0.07)}
            >
              <div className="ed-project-copy">
                <div className="ed-project-meta">
                  <span className="ed-project-index">{project.index}</span>
                  <span className="ed-project-tag">{project.tag}</span>
                </div>
                <h3 className="ed-project-title">{project.title}</h3>
                <p className="ed-project-desc">{project.description}</p>
                {project.external ? (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ed-project-link"
                  >
                    {project.cta}
                  </a>
                ) : (
                  <Link to={project.href} className="ed-project-link">
                    {project.cta}
                  </Link>
                )}
              </div>

              <div className="ed-project-thumb" aria-hidden="true">
                <span className="ed-project-thumb-label">{project.slotLabel}</span>
              </div>
            </motion.article>
          ))}
        </div>
      </motion.section>

      {/* 3. About Me & Why I Chose UI/UX */}
      <div className="ed-about-why">
        <motion.section
          id="about"
          className="ed-section ed-about"
          aria-labelledby="about-heading"
          data-workspace-layer
          data-workspace-layer-label="About Me"
          data-workspace-section
          {...revealProps(0)}
        >
          <h2 id="about-heading" className="ed-section-title">
            About Me
          </h2>
          <p
            id="about-copy"
            className="ed-about-copy"
            data-workspace-layer
            data-workspace-layer-label="Bio"
          >
            I&rsquo;m {site.name}&mdash;a UI/UX designer and B.Tech student who turns complex flows
            into calm, intuitive products. I start with quick sketches on paper, refine every
            spacing and interaction detail in Figma, and build interfaces with frontend code.
          </p>
        </motion.section>

        <motion.section
          id="why-uiux"
          className="ed-section ed-why"
          aria-labelledby="why-uiux-heading"
          data-workspace-layer
          data-workspace-layer-label="Why I Chose UI/UX"
          data-workspace-section
          {...revealProps(0.06)}
        >
          <h2 id="why-uiux-heading" className="ed-section-title">
            Why I Chose UI/UX
          </h2>
          <ol className="ed-why-list">
            {WHY_STATEMENTS.map((item) => (
              <li
                key={item.id}
                id={item.id}
                className="ed-why-item"
                data-workspace-layer
                data-workspace-layer-label={`${item.num} — ${item.text}`}
              >
                <span className="ed-why-num">{item.num}</span>
                <span className="ed-why-sep" aria-hidden="true">
                  &mdash;
                </span>
                <span className="ed-why-text">{item.text}</span>
              </li>
            ))}
          </ol>
        </motion.section>
      </div>

      {/* 4. Experience */}
      <motion.section
        id="experience"
        className="ed-section ed-experience"
        aria-labelledby="experience-heading"
        data-workspace-layer
        data-workspace-layer-label="Experience"
        data-workspace-section
        {...revealProps(0)}
      >
        <h2 id="experience-heading" className="ed-section-title">
          Experience
        </h2>
        <ul className="ed-exp-list">
          {EXPERIENCE_ROWS.map((row, index) => (
            <motion.li
              key={row.id}
              id={row.id}
              className="ed-exp-row"
              data-workspace-layer
              data-workspace-layer-label={`${row.role} · ${row.org}`}
              {...revealProps(index * 0.06)}
            >
              <div className="ed-exp-role">
                <strong>{row.role}</strong>
                <span> · {row.org}</span>
              </div>
              <span className="ed-exp-type">{row.type}</span>
              <p className="ed-exp-impact">{row.impact}</p>
            </motion.li>
          ))}
        </ul>
      </motion.section>

      {/* 5. Toolkit */}
      <motion.section
        id="creative-toolkit"
        className="ed-section ed-toolkit"
        aria-labelledby="toolkit-heading"
        data-workspace-layer
        data-workspace-layer-label="Toolkit"
        data-workspace-section
        {...revealProps(0)}
      >
        <h2 id="toolkit-heading" className="ed-section-title">
          Toolkit
        </h2>
        <ul className="ed-toolkit-wrap">
          {TOOLKIT_ITEMS.map((tool, index) => (
            <motion.li
              key={tool}
              id={`tool-${tool.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              className="ed-toolkit-chip"
              data-workspace-layer
              data-workspace-layer-label={tool}
              {...revealProps(index * 0.025)}
            >
              {tool}
            </motion.li>
          ))}
        </ul>
      </motion.section>

      {/* 6. Footer */}
      <motion.footer
        id="contact-page"
        className="ed-section ed-footer"
        data-workspace-layer
        data-workspace-layer-label="Sign-off Footer"
        data-workspace-section
        {...revealProps(0)}
      >
        <div className="ed-footer-top">
          <h2
            id="contact-closing-title"
            className="ed-footer-headline"
            data-workspace-layer
            data-workspace-layer-label="Let's build something clear."
          >
            Let&rsquo;s build something clear.
          </h2>
          <p
            id="contact-closing-subtitle"
            className="ed-footer-nudge"
            data-workspace-layer
            data-workspace-layer-label="Contact Nudge"
          >
            Reach out via{' '}
            <a href={emailHref}>Email</a>,{' '}
            <a href={linkedinHref} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
            , or grab my{' '}
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
              Resume PDF ↗
            </a>
            .
          </p>
        </div>

        <p
          id="contact-meta"
          className="ed-footer-meta"
          data-workspace-layer
          data-workspace-layer-label="Harshitha Reddy Kondeti · ’26"
        >
          {site.name} · &rsquo;26
        </p>
      </motion.footer>
    </div>
  );
}
