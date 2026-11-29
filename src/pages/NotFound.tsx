import { ButtonLink } from '../components/ui/ButtonLink';
import { PageHeading } from '../components/ui/PageHeading';

export function NotFound() {
  return (
    <div className="max-w-[1040px]">
      <PageHeading>That page doesn’t exist</PageHeading>
      <p className="mt-6 max-w-[62ch]">The link may be old or mistyped.</p>
      <ButtonLink to="/" className="mt-8">
        Go to home
      </ButtonLink>
    </div>
  );
}
