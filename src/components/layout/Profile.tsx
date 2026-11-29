import { Link, useLocation } from 'react-router-dom';
import { site } from '../../content/site';
import { PinIcon } from '../icons';
import { ButtonLink } from '../ui/ButtonLink';

/** Profile details and resume. Designed for red surfaces. */
export function Profile({ compact = false }: { compact?: boolean }) {
  const { pathname } = useLocation();

  return (
    <div>
      <img
        src={site.photo}
        alt={`Portrait of ${site.profileName}`}
        className={`size-28 rounded-full object-cover${compact ? ' home-profile-photo' : ''}`}
      />

      <p className={`text-name font-bold text-balance${compact ? ' mt-6 home-profile-name' : ' mt-6'}`}>
        <Link
          to="/"
          aria-label={site.profileName}
          onClick={() => {
            if (pathname === '/') window.scrollTo({ top: 0, left: 0 });
          }}
          className="rounded-control hover:underline hover:underline-offset-4"
        >
          {site.profileName}
        </Link>
      </p>

      <p className={`flex items-center gap-1.5 text-ui text-cream${compact ? ' mt-2 home-profile-location' : ' mt-2'}`}>
        <PinIcon className="size-4 shrink-0" />
        {site.location}
      </p>

      <section
        aria-label="A little about me"
        className={`mt-4${compact ? ' home-profile-about' : ''}`}
      >
        <h2 className="text-ui font-semibold text-cream">A little about me</h2>
        <div className={`mt-2 grid gap-2 text-ui leading-relaxed${compact ? ' home-profile-about-copy' : ''}`}>
          {site.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      {site.resumeUrl && (
        <div className={`mt-6${compact ? ' home-profile-resume' : ''}`}>
          <ButtonLink
            variant="onRed"
            href={site.resumeUrl}
            targetBlank
            className={compact ? 'home-resume-link' : undefined}
          >
            Resume
            {compact && (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="home-resume-arrow"
              >
                <path d="M4 12 12 4M5 4h7v7" />
              </svg>
            )}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
