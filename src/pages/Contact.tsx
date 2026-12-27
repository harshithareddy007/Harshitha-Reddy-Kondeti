import { site } from '../content/site';
import { ButtonLink } from '../components/ui/ButtonLink';
import { PageHeading } from '../components/ui/PageHeading';

const emailLink = site.socials.find(({ id }) => id === 'email');
const emailHref = emailLink?.href.startsWith('mailto:') ? emailLink.href : null;
const emailAddress = emailHref?.slice('mailto:'.length).split('?')[0] || null;

export function Contact() {
  return (
    <section
      id="contact-page"
      data-workspace-layer
      data-workspace-layer-label="Get in Touch"
      data-workspace-section
      data-workspace-page-layers
      className="contact-page mx-auto w-full"
    >
      <header
        id="contact-intro"
        data-workspace-layer
        data-workspace-layer-label="Header"
        className="contact-intro"
      >
        <p
          id="contact-eyebrow"
          data-workspace-layer
          data-workspace-layer-label="GET IN TOUCH"
          className="contact-reveal contact-label text-caption font-semibold text-red"
        >
          GET IN TOUCH
        </p>
        <PageHeading id="contact-heading" layerLabel="Have a project in mind?" level={2}>
          <span className="contact-reveal contact-heading text-balance">Have a project in mind?</span>
        </PageHeading>
        <p
          id="contact-description"
          data-workspace-layer
          data-workspace-layer-label="Description"
          className="contact-reveal contact-description mt-6 max-w-[62ch] text-lead text-ink-muted"
        >
          I&apos;m always open to meaningful conversations, creative collaborations and opportunities to grow through
          design. If you&apos;d like to work together or simply talk about ideas, I&apos;d love to hear from you.
        </p>
      </header>

      <section
        id="contact-email"
        data-workspace-layer
        data-workspace-layer-label="Email Card"
        aria-labelledby="contact-email-heading"
        className="contact-email-area contact-reveal"
      >
        <div className="contact-email-copy">
          <h2
            id="contact-email-heading"
            data-workspace-layer
            data-workspace-layer-label="Let’s start a conversation."
            className="text-h3 font-semibold text-ink"
          >
            Let&apos;s start a conversation.
          </h2>
          {emailHref && emailAddress ? (
            <a className="contact-email-address mt-3 inline-block text-lead text-red" href={emailHref}>
              {emailAddress}
            </a>
          ) : (
            <p className="contact-email-placeholder mt-3 text-lead text-ink-muted">
              [Add your email address here]
            </p>
          )}
        </div>
        {emailHref && emailAddress && (
          <ButtonLink href={emailHref} className="contact-email-action">
            Send me an email
          </ButtonLink>
        )}
      </section>

      <ul
        id="contact-social-links"
        data-workspace-layer
        data-workspace-layer-label="Social links"
        className="contact-social-links"
      >
        {site.socials.filter(({ id }) => id !== 'email').map(({ id, label, href }) => (
          <li key={id}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>

      <footer
        id="contact-closing"
        data-workspace-layer
        data-workspace-layer-label="Closing Note"
        className="contact-closing contact-reveal"
      >
        <p
          id="contact-closing-title"
          data-workspace-layer
          data-workspace-layer-label="Good design starts with a conversation."
          className="text-h3 font-medium text-ink"
        >
          Good design starts with a conversation.
        </p>
        <p
          id="contact-closing-subtitle"
          data-workspace-layer
          data-workspace-layer-label="Subtitle"
          className="mt-2 text-ui text-ink-muted"
        >
          Open to UI/UX design opportunities and creative collaborations.
        </p>
      </footer>
    </section>
  );
}
