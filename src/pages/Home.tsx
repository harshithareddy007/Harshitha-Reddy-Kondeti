import { site } from '../content/site';
import { Contact } from './Contact';
import { Experience } from './Experience';
import { Projects } from './Projects';

export function Home() {
  return (
    <div
      id="portfolio-page-layers"
      className="workspace-home"
      data-workspace-page-layers
    >
      <section
        id="identity"
        className="workspace-home-section workspace-home-identity"
        data-workspace-layer
        data-workspace-layer-label="Identity"
        data-workspace-section
      >
        <div className="workspace-home-content">
          <h1
            id="identity-name"
            className="workspace-home-name"
            data-workspace-layer
            data-workspace-layer-label={site.name}
            data-page-heading
            tabIndex={-1}
          >
            {site.name}
          </h1>
          <p
            id="identity-role"
            className="workspace-home-role"
            data-workspace-layer
            data-workspace-layer-label={site.role}
          >
            {site.role}
          </p>
        </div>
      </section>

      <section
        id="main-introduction"
        className="workspace-home-section workspace-home-introduction"
        data-workspace-layer
        data-workspace-layer-label="Main Introduction"
        data-workspace-section
      >
        <div className="workspace-home-content">
          <h2
            id="main-introduction-headline"
            className="workspace-home-headline"
            data-workspace-layer
            data-workspace-layer-label="Design should make the next step obvious."
          >
            Design should make the next step obvious.
          </h2>
          <div
            id="main-introduction-copy"
            className="workspace-home-intro"
            data-workspace-layer
            data-workspace-layer-label="Introduction"
          >
            <p>
              I&apos;m interested in understanding people, simplifying complexity, and turning
              ideas into digital experiences that feel intuitive.
            </p>
            <p>
              I bring together research, thoughtful user flows, and visual design to create
              interfaces that help people move forward with clarity.
            </p>
          </div>
        </div>
      </section>

      <section
        id="selected-work"
        className="workspace-home-section workspace-home-projects"
        data-workspace-layer
        data-workspace-layer-label="Selected Work"
        data-workspace-section
      >
        <Projects />
      </section>

      <section
        id="why-uiux"
        className="workspace-home-section workspace-home-why"
        data-workspace-layer
        data-workspace-layer-label="Why UI/UX Design?"
        data-workspace-section
      >
        <div className="workspace-home-content">
          <h2 className="workspace-home-section-title">Why UI/UX Design?</h2>
          <div
            id="why-uiux-copy"
            className="workspace-about-copy"
            data-workspace-layer
            data-workspace-layer-label="Why UI/UX Design? introduction"
          >
            <p>I&apos;ve always enjoyed figuring out how things work and finding ways to make them better.</p>
            <p>
              UI/UX design brought together two things I enjoy: logical problem-solving and
              creative thinking. What interests me most is looking beyond how something looks
              and understanding how it works for the people using it.
            </p>
            <p>
              For me, good design isn&apos;t just about creating attractive interfaces. It&apos;s
              about making experiences easier, clearer, and more meaningful.
            </p>
          </div>
        </div>
      </section>

      <section
        id="experience"
        className="workspace-home-section workspace-home-experience"
        data-workspace-layer
        data-workspace-layer-label="Experience"
        data-workspace-section
      >
        <Experience />
      </section>

      <section
        id="creative-toolkit"
        className="workspace-home-section workspace-home-toolkit"
        data-workspace-layer
        data-workspace-layer-label="My Creative Toolkit"
        data-workspace-section
      >
        <div className="workspace-home-content">
          <h2 className="workspace-home-section-title">My Creative Toolkit</h2>
          <ul className="workspace-tool-list">
            {site.tools.map((tool) => (
              <li
                key={tool}
                id={`tool-${tool.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                data-workspace-layer
                data-workspace-layer-label={tool}
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="about"
        className="workspace-home-section workspace-home-about"
        data-workspace-layer
        data-workspace-layer-label="A Little About Me"
        data-workspace-section
      >
        <div className="workspace-home-content">
          <h2 className="workspace-home-section-title">A Little About Me</h2>
          <div className="workspace-home-about-layout">
            <div
              id="about-photo"
              className="workspace-home-portrait"
              data-workspace-layer
              data-workspace-layer-label="Personal photo"
            >
              <img src={site.photo} alt={site.name} />
            </div>
            <div
              id="about-introduction"
              className="workspace-about-copy"
              data-workspace-layer
              data-workspace-layer-label="About me"
            >
              <p>
                I&apos;m a third-year CSE student with an interest in problem-solving and DSA.
              </p>
              <p>
                I&apos;m tech-minded, creatively curious, and enjoy exploring ways to make
                things work better.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Contact />
    </div>
  );
}
