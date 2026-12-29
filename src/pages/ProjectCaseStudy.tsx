import { Link, Navigate, useParams } from 'react-router-dom';
import { projects } from '../content/projects';
import { site } from '../content/site';

type CaseStudyDecision = {
  number: string;
  title: string;
  rationale: string;
};

type CaseStudyStage = {
  stage: string;
  tools: string;
};

type CaseStudyViewModel = {
  slug: string;
  tabLabel: string;
  title: string;
  meta: string;
  problemSummary: string;
  researchCardTitle: string;
  researchSummary: string;
  researchPoints: readonly string[];
  prdCardTitle: string;
  prdGoals: readonly string[];
  decisions: readonly CaseStudyDecision[];
  screensCaption: string;
  screenPlaceholders: readonly string[];
  prototypeLabel: string;
  prototypeUrl: string;
  stages: readonly CaseStudyStage[];
  behanceUrl: string;
  linkedinUrl: string;
};

const SUBSTACK_BEHANCE_URL =
  'https://www.behance.net/gallery/260527051/Substack-Android-Redesigning-the-Reader-Experience';

const linkedinSocialUrl =
  site.socials.find(({ id }) => id === 'linkedin')?.href ?? 'https://linkedin.com';

const CASE_STUDIES: Record<string, CaseStudyViewModel> = {
  'substack-android-redesign': {
    slug: 'substack-android-redesign',
    tabLabel: 'PROJECT 01 · CASE STUDY',
    title: 'Substack Android Redesign',
    meta: 'Role: UI/UX Designer · Platform: Android · Focus: Reader Experience',
    problemSummary:
      'In the existing Substack Android app, friction builds up across the core reader journey—Discover, Read, Save, Find later, and Resume. Everyday reader tools are tucked behind extra taps, offline downloads feel disconnected, and returning to saved essays or audio/video episodes takes unnecessary effort.',
    researchCardTitle: 'Research Insights',
    researchSummary:
      'Synthesized from 11 Play Store reviews, hands-on Android app exploration, and a side-by-side desktop-to-mobile audit:',
    researchPoints: [
      'Readers struggled to locate saved articles and manage offline downloads reliably on the go.',
      'Key utility destinations felt split between top bars, hidden menus, and inconsistent tabs.',
      'Mobile playback controls lacked the clarity and continuity available on the desktop experience.',
    ],
    prdCardTitle: 'PRD & Goals',
    prdGoals: [
      'Clearer offline access for commuting and low-connectivity reading',
      'Faster saved-post retrieval with dedicated search and sorting',
      'Simpler top-level navigation and predictable account structure',
      'Smoother audio and video playback & resume controls',
    ],
    decisions: [
      {
        number: '01',
        title: 'Profile Tab Restructure',
        rationale:
          'Reorganized into Downloads, Saved, Archive, and Activity, replacing the hamburger menu with a clear Settings gear.',
      },
      {
        number: '02',
        title: 'Offline Downloads & Saved',
        rationale:
          'Added an offline-ready local files view plus search, "Latest" sorting, and reading metadata inside Saved.',
      },
      {
        number: '03',
        title: 'Audio & Video Controls',
        rationale:
          'Refined player and mini-player controls for smoother resume and listening flows.',
      },
    ],
    screensCaption: 'High-resolution Android screen exports & interactive prototype slot',
    screenPlaceholders: [
      '01 · Profile & Settings',
      '02 · Downloads & Saved',
      '03 · Audio / Video Player',
    ],
    prototypeLabel: 'Open Interactive Prototype ↗',
    prototypeUrl: SUBSTACK_BEHANCE_URL,
    stages: [
      { stage: 'Research & Planning', tools: 'Play Store Reviews, Notion' },
      { stage: 'Exploration & UI', tools: 'Paper Sketches, Figma, Figma Make' },
      { stage: 'Presentation', tools: 'Behance' },
    ],
    behanceUrl: SUBSTACK_BEHANCE_URL,
    linkedinUrl: linkedinSocialUrl,
  },
};

function getCaseStudyForSlug(slug: string | undefined): CaseStudyViewModel | null {
  if (!slug) return null;
  if (CASE_STUDIES[slug]) return CASE_STUDIES[slug];

  const catalogProject = projects.find((project) => project.slug === slug);
  if (!catalogProject) return null;

  return {
    slug: catalogProject.slug,
    tabLabel: `PROJECT ${catalogProject.number} · CASE STUDY`,
    title: catalogProject.title,
    meta: `Role: UI/UX Designer · Scope: ${catalogProject.category}`,
    problemSummary: catalogProject.introduction,
    researchCardTitle: 'Research Insights',
    researchSummary: catalogProject.caseStudySections[1]?.description ?? catalogProject.description,
    researchPoints: [
      'Structured problem framing and discovery notes are being prepared for this project.',
    ],
    prdCardTitle: 'PRD & Goals',
    prdGoals: [
      catalogProject.caseStudySections[2]?.description ?? 'Define user flows and core product goals.',
      'Establish clear hierarchy and intuitive interactions across key screens.',
    ],
    decisions: [
      {
        number: '01',
        title: catalogProject.caseStudySections[3]?.title ?? 'Wireframes and design explorations',
        rationale:
          catalogProject.caseStudySections[3]?.description ??
          'Exploratory sketches and wireframes leading to the interface structure.',
      },
      {
        number: '02',
        title: catalogProject.caseStudySections[4]?.title ?? 'Final interface',
        rationale:
          catalogProject.caseStudySections[4]?.description ??
          'Refined high-fidelity UI and spacing system.',
      },
      {
        number: '03',
        title: catalogProject.caseStudySections[5]?.title ?? 'Key design decisions',
        rationale:
          catalogProject.caseStudySections[5]?.description ??
          'Documented trade-offs and design system choices.',
      },
    ],
    screensCaption: 'High-resolution project screens coming soon',
    screenPlaceholders: ['01 · Overview', '02 · Core Flow', '03 · Final Screens'],
    prototypeLabel: 'Open Interactive Prototype ↗',
    prototypeUrl: site.socials.find(({ id }) => id === 'behance')?.href ?? SUBSTACK_BEHANCE_URL,
    stages: [
      { stage: 'Research & Planning', tools: 'User Notes, Notion' },
      { stage: 'Exploration & UI', tools: 'Paper Sketches, Figma, Figma Make' },
      { stage: 'Presentation', tools: 'Behance' },
    ],
    behanceUrl: site.socials.find(({ id }) => id === 'behance')?.href ?? SUBSTACK_BEHANCE_URL,
    linkedinUrl: linkedinSocialUrl,
  };
}

export function ProjectCaseStudy() {
  const { slug } = useParams();
  const study = getCaseStudyForSlug(slug);
  if (!study) return <Navigate to="/not-found" replace />;

  return (
    <article
      id={`case-study-${study.slug}`}
      data-workspace-layer
      data-workspace-layer-label={study.title}
      data-workspace-page-layers
      className="ed-portfolio ed-case-study"
    >
      <div className="nb-cs-back-row">
        <Link to="/" className="nb-cs-back-link">
          ← Back to Portfolio
        </Link>
      </div>

      {/* Folder Header + 1. Problem */}
      <section
        id="case-study-problem"
        className="nb-cs-section"
        aria-labelledby="case-study-problem-heading"
        data-workspace-layer
        data-workspace-layer-label="Problem"
        data-workspace-section
      >
        <header className="nb-cs-hero-folder">
          <div className="nb-cs-hero-tab">{study.tabLabel}</div>
          <div className="nb-cs-hero-body">
            <h1
              id="case-study-title"
              data-page-heading
              tabIndex={-1}
              className="nb-cs-title outline-none"
              data-workspace-layer
              data-workspace-layer-label={study.title}
            >
              {study.title}
            </h1>
            <p
              id="case-study-meta"
              className="nb-cs-meta"
              data-workspace-layer
              data-workspace-layer-label="Metadata"
            >
              {study.meta}
            </p>
          </div>
        </header>

        <div className="nb-cs-problem-block">
          <h2
            id="case-study-problem-heading"
            className="ed-section-title"
            data-workspace-layer
            data-workspace-layer-label="Problem Heading"
          >
            Problem
          </h2>
          <p
            id="case-study-problem-copy"
            className="nb-cs-lead"
            data-workspace-layer
            data-workspace-layer-label="Problem Statement"
          >
            {study.problemSummary}
          </p>
        </div>
      </section>

      {/* 2. Research & PRD */}
      <section
        id="case-study-research-prd"
        className="nb-cs-section"
        aria-labelledby="case-study-research-heading"
        data-workspace-layer
        data-workspace-layer-label="Research & PRD"
        data-workspace-section
      >
        <h2
          id="case-study-research-heading"
          className="ed-section-title"
          data-workspace-layer
          data-workspace-layer-label="Research & PRD Heading"
        >
          Research &amp; PRD
        </h2>

        <div className="nb-cs-two-col">
          <div
            id="case-study-research-card"
            className="nb-cs-card"
            data-workspace-layer
            data-workspace-layer-label={study.researchCardTitle}
          >
            <h3 className="nb-cs-card-title">{study.researchCardTitle}</h3>
            <p className="nb-cs-card-copy">{study.researchSummary}</p>
            <ul className="nb-cs-bullets">
              {study.researchPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>

          <div
            id="case-study-prd-card"
            className="nb-cs-card nb-cs-card--tinted"
            data-workspace-layer
            data-workspace-layer-label={study.prdCardTitle}
          >
            <h3 className="nb-cs-card-title">{study.prdCardTitle}</h3>
            <ul className="nb-cs-bullets">
              {study.prdGoals.map((goal) => (
                <li key={goal}>{goal}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Key Design Decisions */}
      <section
        id="case-study-decisions"
        className="nb-cs-section"
        aria-labelledby="case-study-decisions-heading"
        data-workspace-layer
        data-workspace-layer-label="Key Design Decisions"
        data-workspace-section
      >
        <h2
          id="case-study-decisions-heading"
          className="ed-section-title"
          data-workspace-layer
          data-workspace-layer-label="Key Design Decisions Heading"
        >
          Key Design Decisions
        </h2>

        <ol className="nb-cs-decisions">
          {study.decisions.map((decision) => (
            <li
              key={decision.number}
              id={`case-study-decision-${decision.number}`}
              className="nb-cs-decision-row"
              data-workspace-layer
              data-workspace-layer-label={`${decision.number} — ${decision.title}`}
            >
              <span className="nb-cs-decision-num">{decision.number}</span>
              <div className="nb-cs-decision-copy">
                <h3 className="nb-cs-decision-title">{decision.title}</h3>
                <p className="nb-cs-decision-rationale">{decision.rationale}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Final Screens & Working Prototype */}
      <section
        id="case-study-screens"
        className="nb-cs-section"
        aria-labelledby="case-study-screens-heading"
        data-workspace-layer
        data-workspace-layer-label="Final Screens & Working Prototype"
        data-workspace-section
      >
        <h2
          id="case-study-screens-heading"
          className="ed-section-title"
          data-workspace-layer
          data-workspace-layer-label="Final Screens Heading"
        >
          Final Screens &amp; Working Prototype
        </h2>

        <div
          id="case-study-screens-stage"
          className="nb-cs-screens-stage"
          data-workspace-layer
          data-workspace-layer-label="Screens Showcase Area"
        >
          <div className="nb-cs-screen-slots">
            {study.screenPlaceholders.map((slotLabel) => (
              <div key={slotLabel} className="nb-cs-screen-slot">
                <span className="nb-cs-screen-slot-label">{slotLabel}</span>
              </div>
            ))}
          </div>
          <p className="nb-cs-screens-caption">{study.screensCaption}</p>
          <a
            href={study.prototypeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-cs-btn nb-cs-btn--primary"
          >
            {study.prototypeLabel}
          </a>
        </div>
      </section>

      {/* 5. Tools Used in Each Stage + Action Row */}
      <section
        id="case-study-tools"
        className="nb-cs-section"
        aria-labelledby="case-study-tools-heading"
        data-workspace-layer
        data-workspace-layer-label="Tools Used in Each Stage"
        data-workspace-section
      >
        <h2
          id="case-study-tools-heading"
          className="ed-section-title"
          data-workspace-layer
          data-workspace-layer-label="Tools Heading"
        >
          Tools Used in Each Stage
        </h2>

        <div className="nb-cs-stage-strip">
          {study.stages.map((item) => (
            <div key={item.stage} className="nb-cs-stage-cell">
              <span className="nb-cs-stage-label">{item.stage}</span>
              <p className="nb-cs-stage-tools">{item.tools}</p>
            </div>
          ))}
        </div>

        <div className="nb-cs-actions">
          <a
            href={study.behanceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-cs-btn nb-cs-btn--primary"
          >
            Read Full Case Study on Behance ↗
          </a>
          <a
            href={study.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-cs-btn nb-cs-btn--secondary"
          >
            View Post on LinkedIn ↗
          </a>
        </div>
      </section>
    </article>
  );
}
