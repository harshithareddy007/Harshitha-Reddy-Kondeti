import { Link } from 'react-router-dom';

const SKILL_STICKERS = [
  { label: 'UI/UX Design', tone: 'yellow' },
  { label: 'Prototyping', tone: 'teal' },
  { label: 'User Research', tone: 'pink' },
  { label: 'Design Systems', tone: 'cobalt' },
  { label: 'Frontend (React)', tone: 'lavender' },
] as const;

const FOLDER_PROJECTS = [
  {
    id: 'project-substack',
    layerLabel: 'Substack Android Redesign',
    tab: 'PROJECT 01 · BEHANCE',
    title: 'Substack Android Redesign',
    description:
      'Reimagining the mobile reader experience—Profile, Offline Downloads, Saved, and Audio/Video controls.',
    cta: 'View Case Study ↗',
    href: 'https://www.behance.net/gallery/260527051/Substack-Android-Redesigning-the-Reader-Experience',
    external: true,
    tone: 'charcoal',
  },
  {
    id: 'project-hyd-youth',
    layerLabel: 'HYD Youth Visual System',
    tab: 'PROJECT 02 · CLIENT APPROVED',
    title: 'HYD Youth Visual System',
    description:
      'A 3×6 ft event standee, digital PDF brochure, and cohesive visual identity system built from scratch.',
    cta: 'View Case Study ↗',
    href: '/projects/product-design',
    external: false,
    tone: 'yellow',
  },
  {
    id: 'project-paytm-kit',
    layerLabel: 'Paytm Everyday Carry & Desk Kit',
    tab: 'PROJECT 03 · CONTEST ENTRY',
    title: 'Paytm Everyday Carry & Desk Kit',
    description:
      'Sketched and designed in Figma: minimalist card holder, extended desk mat, walnut pen holder, and cap.',
    cta: 'View Case Study ↗',
    href: '/projects/interface-exploration',
    external: false,
    tone: 'white',
  },
] as const;

const WHY_NODES = [
  {
    id: 'why-node-curiosity',
    step: '01 · curiosity',
    tone: 'yellow',
    title: 'Curiosity for how things work',
    copy: 'I love noticing everyday details, questioning clunky designs, and exploring new ideas from scratch.',
  },
  {
    id: 'why-node-clarity',
    step: '02 · clarity',
    tone: 'mint',
    title: 'Love for problem-solving',
    copy: 'I like breaking down complex problems and finding simpler, more meaningful solutions.',
  },
  {
    id: 'why-node-craft',
    step: '03 · craft',
    tone: 'lavender',
    title: 'Creative exploration',
    copy: 'I enjoy bringing sketching, visual thinking, and technology together to turn ideas into real experiences.',
  },
] as const;

const EXPERIENCE_ITEMS = [
  {
    id: 'exp-student-forge',
    dotTone: 'cobalt',
    dateLabel: 'OFFLINE INTERNSHIP',
    title: 'UI/UX Design Intern · Student Forge',
    description:
      'Worked offline on wireframing, user flows, and interface design across real product tasks.',
    tags: ['Figma', 'Wireframing', 'UI Design'],
  },
  {
    id: 'exp-decode-labs',
    dotTone: 'yellow',
    dateLabel: 'ONLINE INTERNSHIP',
    title: 'UI/UX Design Intern · Decode Labs',
    description:
      'Collaborated remotely on UI exploration, prototyping, and refining user-facing screens.',
    tags: ['Figma', 'Prototyping', 'UX Flows'],
  },
  {
    id: 'exp-hyd-youth',
    dotTone: 'mint',
    dateLabel: 'VOLUNTEER · 2026',
    title: 'Volunteer Designer · HYD Youth',
    description:
      'Designed an approved 3×6 ft event standee, digital PDF brochure, and visual identity system from scratch.',
    tags: ['Visual Identity', 'Print & Digital', 'Figma'],
  },
] as const;

function DashedFlowArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 18"
      fill="none"
      className="nb-why-arrow"
    >
      <path
        d="M2 9h21"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="3 3"
      />
      <path
        d="M19 4.5 24.5 9 19 13.5"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

function CurvedArrowLeft() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 46 28"
      fill="none"
      className="nb-hero-arrow nb-hero-arrow--left"
    >
      <path
        d="M3 7c13-6 27-4 37 11"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M34 17l6.5 1.5-1.5-6.5"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CurvedArrowRight() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 46 28"
      fill="none"
      className="nb-hero-arrow nb-hero-arrow--right"
    >
      <path
        d="M43 7C30 1 16 3 6 18"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12 17 5.5 18.5 7 12"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Home() {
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
      className="nb-portfolio"
      data-workspace-layer
      data-workspace-layer-label="Portfolio"
      data-workspace-page-layers
    >
      {/* 1. Hero Section */}
      <section
        id="hero"
        className="nb-section nb-hero"
        data-workspace-layer
        data-workspace-layer-label="Hero"
        data-workspace-section
      >
        <p
          id="hero-eyebrow"
          className="nb-handwriting nb-hero-eyebrow"
          data-workspace-layer
          data-workspace-layer-label="my name is"
        >
          my name is
        </p>

        <div className="nb-hero-name-stage">
          <div className="nb-hero-flank nb-hero-flank--left">
            <span
              id="hero-badge-role"
              className="nb-sticky-badge nb-sticky-badge--yellow"
              data-workspace-layer
              data-workspace-layer-label="UI/UX Designer"
            >
              UI/UX Designer
            </span>
            <CurvedArrowLeft />
          </div>

          <div
            id="identity-name"
            className="nb-name-sticker"
            data-workspace-layer
            data-workspace-layer-label="HARSHITHA"
          >
            HARSHITHA
          </div>

          <div className="nb-hero-flank nb-hero-flank--right">
            <CurvedArrowRight />
            <span
              id="hero-badge-location"
              className="nb-sticky-badge nb-sticky-badge--mint"
              data-workspace-layer
              data-workspace-layer-label="Hyderabad, IN"
            >
              Hyderabad, IN
            </span>
          </div>
        </div>

        <p
          id="hero-availability"
          className="nb-hero-subline"
          data-workspace-layer
          data-workspace-layer-label="Availability"
        >
          <span className="nb-pulse-dot" aria-hidden="true" />
          <span>Open to UI/UX Internships · 1x Design Intern · B.Tech</span>
        </p>

        <h1
          id="main-introduction-headline"
          className="nb-hero-headline"
          data-workspace-layer
          data-workspace-layer-label="I design interfaces that feel calm, clear, and obvious."
          data-page-heading
          tabIndex={-1}
        >
          I design interfaces that feel
          <br />
          calm, clear, and obvious.
        </h1>

        <button
          type="button"
          className="nb-cta-button"
          onClick={scrollToSelectedWork}
        >
          VIEW MY WORK ↓
        </button>
      </section>

      {/* 2. About Me ("what's up") */}
      <section
        id="about"
        className="nb-section nb-about"
        aria-labelledby="about-tag"
        data-workspace-layer
        data-workspace-layer-label="About Me"
        data-workspace-section
      >
        <span
          id="about-tag"
          className="nb-handwriting nb-tag-label"
          data-workspace-layer
          data-workspace-layer-label="about me"
        >
          about me
        </span>

        <p
          id="about-copy"
          className="nb-about-text"
          data-workspace-layer
          data-workspace-layer-label="Introduction"
        >
          I&rsquo;m Harshitha Reddy Kondeti - a UI/UX designer and B.Tech student who turns messy
          flows into calm, intuitive experiences. I start on paper with quick sketches, refine every
          spacing and interaction detail in Figma, and build the final product with frontend code.
        </p>

        <ul
          id="about-skill-stickers"
          className="nb-sticker-row"
          aria-label="Core design and frontend skills"
          data-workspace-layer
          data-workspace-layer-label="Skill Stickers"
        >
          {SKILL_STICKERS.map((pill) => (
            <li key={pill.label} className={`nb-skill-sticker nb-skill-sticker--${pill.tone}`}>
              {pill.label}
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Selected Work (Stacked Folder-Tab Project Cards) */}
      <section
        id="selected-work"
        className="nb-section nb-work"
        aria-labelledby="selected-work-heading"
        data-workspace-layer
        data-workspace-layer-label="Selected Work"
        data-workspace-section
      >
        <header className="nb-section-header">
          <h2
            id="selected-work-heading"
            className="nb-section-title"
            data-workspace-layer
            data-workspace-layer-label="Heading"
          >
            Selected Work
          </h2>
          <p
            id="selected-work-caption"
            className="nb-section-caption"
            data-workspace-layer
            data-workspace-layer-label="Caption"
          >
            Case studies &amp; builds
          </p>
        </header>

        <div
          id="selected-work-folders"
          className="nb-folder-stack"
          data-workspace-layer
          data-workspace-layer-label="Folder Cards"
        >
          {FOLDER_PROJECTS.map((project) => (
            <article
              key={project.id}
              id={project.id}
              className={`nb-folder-card nb-folder-card--${project.tone}`}
              data-workspace-layer
              data-workspace-layer-label={project.layerLabel}
            >
              <div className="nb-folder-tab">{project.tab}</div>
              <div className="nb-folder-body">
                <h3 className="nb-folder-title">{project.title}</h3>
                <p className="nb-folder-desc">{project.description}</p>
                {project.external ? (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nb-folder-link"
                  >
                    {project.cta}
                  </a>
                ) : (
                  <Link to={project.href} className="nb-folder-link">
                    {project.cta}
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Why I Chose UI/UX Design */}
      <section
        id="why-uiux"
        className="nb-section nb-why"
        aria-labelledby="why-uiux-heading"
        data-workspace-layer
        data-workspace-layer-label="Why I Chose UI/UX"
        data-workspace-section
      >
        <h2
          id="why-uiux-heading"
          className="nb-section-title"
          data-workspace-layer
          data-workspace-layer-label="Heading"
        >
          Why I Chose UI/UX
        </h2>

        <div
          id="why-uiux-nodes"
          className="nb-why-flow"
          data-workspace-layer
          data-workspace-layer-label="3-Node Flow"
        >
          {WHY_NODES.map((node, index) => (
            <div key={node.id} className="nb-why-flow-segment">
              <article
                id={node.id}
                className={`nb-why-node nb-why-node--${node.tone}`}
                data-workspace-layer
                data-workspace-layer-label={node.title}
              >
                <span className="nb-handwriting nb-why-step">{node.step}</span>
                <h3 className="nb-why-node-title">{node.title}</h3>
                <p className="nb-why-node-copy">{node.copy}</p>
              </article>
              {index < WHY_NODES.length - 1 && <DashedFlowArrow />}
            </div>
          ))}
        </div>

        <p
          id="why-uiux-title"
          className="nb-why-statement"
          data-workspace-layer
          data-workspace-layer-label="Closing Statement"
        >
          I&rsquo;m drawn to the space where{' '}
          <span className="nb-why-highlight">curiosity meets creative problem-solving.</span>
        </p>
      </section>

      {/* 5. Experience & Toolkit */}
      <section
        id="experience-toolkit"
        className="nb-section nb-exp-toolkit"
        aria-label="Experience and toolkit"
        data-workspace-layer
        data-workspace-layer-label="Experience & Toolkit"
        data-workspace-section
      >
        <div
          id="experience"
          className="nb-exp-col"
          data-workspace-layer
          data-workspace-layer-label="Experience"
        >
          <h2 className="nb-section-title">Experience</h2>
          <ol className="nb-timeline">
            {EXPERIENCE_ITEMS.map((item) => (
              <li
                key={item.id}
                id={item.id}
                className="nb-timeline-item"
                data-workspace-layer
                data-workspace-layer-label={item.title}
              >
                <span className="nb-timeline-date">{item.dateLabel}</span>
                <span
                  aria-hidden="true"
                  className={`nb-timeline-dot nb-timeline-dot--${item.dotTone}`}
                />
                <div className="nb-timeline-content">
                  <h3 className="nb-timeline-title">{item.title}</h3>
                  <p className="nb-timeline-desc">{item.description}</p>
                  <ul className="nb-timeline-tags" aria-label={`${item.title} tools`}>
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div
          id="creative-toolkit"
          className="nb-toolkit-col"
          data-workspace-layer
          data-workspace-layer-label="Toolkit"
        >
          <h2 className="nb-section-title">Toolkit</h2>
          <ul className="nb-toolkit-grid">
            {TOOLKIT_ITEMS.map((tool) => (
              <li
                key={tool}
                id={`tool-${tool.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className="nb-toolkit-chip"
                data-workspace-layer
                data-workspace-layer-label={tool}
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Footer ("Get in touch") */}
      <footer
        id="contact-page"
        className="nb-section nb-footer-signoff"
        data-workspace-layer
        data-workspace-layer-label="Sign-off Footer"
        data-workspace-section
      >
        <span
          id="contact-page-tag"
          className="nb-handwriting nb-footer-sticky-tag"
          data-workspace-layer
          data-workspace-layer-label="end of page 01"
        >
          end of page 01
        </span>

        <div className="nb-footer-card">
          <p
            id="contact-closing-title"
            className="nb-footer-headline"
            data-workspace-layer
            data-workspace-layer-label="Sign-off Headline"
          >
            Thanks for scrolling through my sketchbook.
          </p>
          <p
            id="contact-closing-subtitle"
            className="nb-footer-sub"
            data-workspace-layer
            data-workspace-layer-label="Sub-text"
          >
            Always happy to chat about internships, design critiques, or fun side projects&mdash;reach
            out via Email or LinkedIn in the right panel.
          </p>
          <div className="nb-footer-meta-row">
            <span
              id="contact-meta-location"
              className="nb-footer-meta"
              data-workspace-layer
              data-workspace-layer-label="Location"
            >
              Harshitha Reddy Kondeti · Hyderabad
            </span>
            <span
              id="contact-meta-year"
              className="nb-footer-pill"
              data-workspace-layer
              data-workspace-layer-label="Portfolio ’26"
            >
              Portfolio &rsquo;26
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
