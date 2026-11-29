import { PageHeading } from '../components/ui/PageHeading';

/** Temporary page body for sections that are built in a later stage. Delete once replaced. */
export function StagePlaceholder({ title }: { title: string }) {
  return (
    <div className="max-w-[1040px]">
      <PageHeading>{title}</PageHeading>
      <p className="mt-6 max-w-[62ch] text-ink-muted">This section is built in the next stage.</p>
    </div>
  );
}
