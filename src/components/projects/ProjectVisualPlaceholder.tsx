export function ProjectVisualPlaceholder({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Project ${number} visual placeholder: ${label}`}
      className="project-visual-placeholder"
    >
      <span className="project-visual-number">{number}</span>
      <div className="project-visual-message">
        <span className="project-visual-accent" />
        <span>{label}</span>
      </div>
      <span className="project-visual-status">TEMPORARY PLACEHOLDER</span>
    </div>
  );
}
