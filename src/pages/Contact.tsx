import { site } from '../content/site';
import { ButtonLink } from '../components/ui/ButtonLink';
import { PageHeading } from '../components/ui/PageHeading';

const emailLink = site.socials.find(({ id }) => id === 'email');
const emailHref = emailLink?.href.startsWith('mailto:') ? emailLink.href : null;
const emailAddress = emailHref?.slice('mailto:'.length).split('?')[0] || null;

export function Contact() {
  return (
    <section className="contact-page mx-auto max-w-[1040px]">
      <header className="contact-intro">
        <p className="contact-reveal contact-label text-caption font-semibold text-red">GET IN TOUCH</p>
        <PageHeading>
          <span className="contact-reveal contact-heading text-balance">Have a project in mind?</span>
        </PageHeading>
        <p className="contact-reveal contact-description mt-6 max-w-[62ch] text-lead text-ink-muted">
          I&apos;m always open to meaningful conversations, creative collaborations and opportunities to grow through
          design. If you&apos;d like to work together or simply talk about ideas, I&apos;d love to hear from you.
        </p>
      </header>

      <section aria-labelledby="contact-email-heading" className="contact-email-area contact-reveal">
        <div className="contact-email-copy">
          <h2 id="contact-email-heading" className="text-h3 font-semibold text-ink">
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

      <footer className="contact-closing contact-reveal">
        <p className="text-h3 font-medium text-ink">Good design starts with a conversation.</p>
        <p className="mt-2 text-ui text-ink-muted">
          Open to UI/UX design opportunities and creative collaborations.
        </p>
      </footer>
    </section>
  );
}
