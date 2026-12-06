import { Link, Navigate, useParams } from 'react-router-dom';
import { ProjectVisualPlaceholder } from '../components/projects/ProjectVisualPlaceholder';
import { PageHeading } from '../components/ui/PageHeading';
import { projects } from '../content/projects';

export function ProjectCaseStudy() {
  const { slug } = useParams();
  const projectIndex = projects.findIndex((project) => project.slug === slug);
  if (projectIndex < 0) return <Navigate to="/not-found" replace />;

  const project = projects[projectIndex];
  const previousProject = projects[(projectIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(projectIndex + 1) % projects.length];

  return (
    <article
      id={`case-study-${project.slug}`}
      data-workspace-layer
      data-workspace-layer-label={project.title}
      data-workspace-page-layers
      className="case-study-page mx-auto max-w-[1040px]"
    >
      <header className="case-study-header max-w-[70ch]">
        <div className="case-study-title-row">
          <PageHeading>
            <span className="case-study-title">{project.title}</span>
          </PageHeading>
          <Link to="/projects" className="case-study-back-link inline-flex min-h-11 items-center text-ui font-medium text-ink-muted">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16.5 10h-12m5 5-5-5 5-5" />
            </svg>
            All projects
          </Link>
        </div>
        <p className="mt-2 text-caption font-semibold tracking-[0.14em] text-red">
          PROJECT {project.number} <span aria-hidden="true">·</span> CASE STUDY PLACEHOLDER
        </p>
        <p className="mt-3 text-ui font-medium text-ink-muted">{project.category}</p>
        <p className="mt-6 text-lead leading-relaxed text-ink-muted">{project.introduction}</p>
      </header>

      <div className="case-study-hero-visual mt-12 md:mt-16">
        <ProjectVisualPlaceholder number={project.number} label="Project visuals coming soon" />
      </div>

      <div className="case-study-sections mt-12 md:mt-16">
        {project.caseStudySections.map((section, index) => (
          <section
            key={section.title}
            id={`case-study-${project.slug}-section-${index + 1}`}
            data-workspace-layer
            data-workspace-layer-label={section.title}
            className="case-study-section"
          >
            <div className="case-study-section-heading">
              <p className="text-caption font-medium text-red">{String(index + 1).padStart(2, '0')}</p>
              <h2 className="mt-2 text-h3 font-semibold text-ink">{section.title}</h2>
            </div>
            <div className="case-study-section-body">
              <p className="max-w-[58ch] text-ui leading-relaxed text-ink-muted">{section.description}</p>
              {section.visualPlaceholder && (
                <div className="case-study-section-visual mt-6">
                  <ProjectVisualPlaceholder number={project.number} label={section.visualPlaceholder} />
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      <nav aria-label="Project navigation" className="case-study-navigation">
        <Link to={`/projects/${previousProject.slug}`} className="case-study-navigation-link">
          <span className="text-caption text-ink-muted">Previous project</span>
          <span className="mt-1 text-ui font-semibold text-ink">{previousProject.title}</span>
        </Link>
        <Link to={`/projects/${nextProject.slug}`} className="case-study-navigation-link case-study-navigation-next">
          <span className="text-caption text-ink-muted">Next project</span>
          <span className="mt-1 text-ui font-semibold text-ink">{nextProject.title}</span>
        </Link>
      </nav>
    </article>
  );
}
