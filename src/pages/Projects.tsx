import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ProjectVisualPlaceholder } from '../components/projects/ProjectVisualPlaceholder';
import { PageHeading } from '../components/ui/PageHeading';
import { projects } from '../content/projects';

export function Projects() {
  const projectListRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = projectListRef.current?.querySelectorAll<HTMLElement>('.project-preview-item');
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
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.1,
      },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="projects-page"
      data-workspace-page-layers
      className="projects-page mx-auto w-full"
    >
      <header
        id="selected-work-header"
        data-workspace-layer
        data-workspace-layer-label="Header"
        className="max-w-[62ch]"
      >
        <PageHeading id="selected-work-heading" layerLabel="Section Heading" level={2}>
          Selected Work
        </PageHeading>
        <p
          id="selected-work-description"
          data-workspace-layer
          data-workspace-layer-label="Description"
          className="mt-5 text-lead text-ink-muted"
        >
          A collection of projects where I explore problems, understand user needs, and turn
          ideas into meaningful experiences.
        </p>
      </header>

      <ol
        ref={projectListRef}
        id="selected-work-cards"
        data-workspace-layer
        data-workspace-layer-label="Project Cards"
        className="project-preview-list mt-12 md:mt-16"
      >
        {projects.map((project) => (
          <li
            key={project.slug}
            id={`project-${project.slug}`}
            data-workspace-layer
            data-workspace-layer-label={project.title}
            className="project-preview-item"
          >
            <Link
              to={`/projects/${project.slug}`}
              className="project-preview-link rounded-control focus-visible:outline-offset-4"
            >
              <div
                id={`project-${project.slug}-preview`}
                data-workspace-layer
                data-workspace-layer-label="Preview"
                className="project-preview-visual"
              >
                <div className="project-preview-visual-surface">
                  <ProjectVisualPlaceholder number={project.number} label="Preview coming soon" />
                </div>
              </div>

              <div
                id={`project-${project.slug}-details`}
                data-workspace-layer
                data-workspace-layer-label="Details"
                className="project-preview-copy"
              >
                <p
                  id={`project-${project.slug}-status`}
                  data-workspace-layer
                  data-workspace-layer-label="Status"
                  className="project-preview-status text-caption font-medium text-red"
                >
                  PROJECT {project.number} <span aria-hidden="true">·</span> CASE STUDY PLACEHOLDER
                </p>
                <h2
                  id={`project-${project.slug}-title`}
                  data-workspace-layer
                  data-workspace-layer-label="Title"
                  className="mt-3 text-h2 font-semibold text-ink"
                >
                  {project.title}
                </h2>
                <p
                  id={`project-${project.slug}-category`}
                  data-workspace-layer
                  data-workspace-layer-label="Category"
                  className="mt-2 text-ui font-medium text-ink-muted"
                >
                  {project.category}
                </p>
                <p
                  id={`project-${project.slug}-description`}
                  data-workspace-layer
                  data-workspace-layer-label="Description"
                  className="mt-4 max-w-[52ch] text-ui leading-relaxed text-ink-muted"
                >
                  {project.description}
                </p>
                <span className="project-preview-action mt-5 inline-flex min-h-11 items-center gap-2 text-ui font-semibold text-red">
                  View case study
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M3.5 10h12m-5-5 5 5-5 5" />
                  </svg>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
