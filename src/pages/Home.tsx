import { site } from '../content/site';
import { Profile } from '../components/layout/Profile';
import { SocialLinks } from '../components/layout/SocialLinks';
import { ButtonLink } from '../components/ui/ButtonLink';
import { Chip } from '../components/ui/Chip';

export function Home() {
  return (
    <div className="home-content max-w-[1040px]">
      <div className="home-hero-copy">
        <p className="home-heading-script home-entrance home-entrance-tagline mb-2 font-script text-script text-red lg:text-[clamp(2rem,7vh,4.5rem)]">
          Design should make the next step obvious.
        </p>

        <h1
          data-page-heading
          tabIndex={-1}
          className="home-heading-title home-entrance home-entrance-heading text-hero font-bold text-balance text-ink outline-none lg:text-[clamp(2rem,6.5vh,4rem)]"
        >
          <span className="whitespace-nowrap">UI/UX</span> Designer
        </h1>

        <div className="home-intro home-entrance home-entrance-intro mt-8 max-w-[62ch] text-lead lg:mt-[clamp(1rem,3vh,2rem)]">
          <p>I think about what people need, what they see, and what they should do next.</p>
          <p>
            I bring these pieces together through user research, thoughtful flows and interfaces that make digital
            experiences easier to understand and use.
          </p>
        </div>

        <div className="home-actions home-entrance home-entrance-actions mt-8 flex flex-wrap gap-4 lg:mt-[clamp(1rem,3vh,2rem)]">
          <ButtonLink to="/projects">Explore My Work</ButtonLink>
        </div>
      </div>

      <div className="home-tools home-entrance home-entrance-tools">
        <p id="tools-label" className="text-caption text-ink-muted">
          MY CREATIVE TOOLKIT
        </p>
        <ul aria-labelledby="tools-label" className="mt-3 flex flex-wrap gap-2 lg:mt-[clamp(0.5rem,1.5vh,0.75rem)]">
          {site.tools.map((tool) => (
            <li key={tool}>
              <Chip>{tool}</Chip>
            </li>
          ))}
        </ul>
      </div>

      {/* Below lg the sidebar is hidden, so the profile moves below the homepage content. */}
      <section
        aria-label="Profile"
        className="home-mobile-profile on-red mt-8 rounded-card bg-red p-5 text-cream lg:hidden"
      >
        <Profile compact />
        <SocialLinks className="mt-3" />
      </section>
    </div>
  );
}
