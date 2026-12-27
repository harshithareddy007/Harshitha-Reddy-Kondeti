function ProjectSchematic({ number }: { number: string }) {
  if (number === '01') {
    return (
      <svg viewBox="0 0 180 112" fill="none" className="project-visual-schematic" aria-hidden="true">
        <rect x="8" y="10" width="112" height="92" rx="6" stroke="currentColor" strokeOpacity="0.28" />
        <line x1="8" y1="26" x2="120" y2="26" stroke="currentColor" strokeOpacity="0.2" />
        <circle cx="18" cy="18" r="2.2" fill="var(--color-red)" />
        <circle cx="26" cy="18" r="2.2" fill="currentColor" fillOpacity="0.25" />
        <rect x="18" y="36" width="52" height="8" rx="2" fill="currentColor" fillOpacity="0.16" />
        <rect x="18" y="50" width="38" height="4" rx="2" fill="currentColor" fillOpacity="0.12" />
        <rect x="18" y="64" width="92" height="28" rx="4" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" />
        <rect x="128" y="24" width="44" height="78" rx="7" fill="var(--color-paper)" stroke="currentColor" strokeOpacity="0.35" />
        <rect x="136" y="34" width="28" height="18" rx="3" fill="var(--color-red)" fillOpacity="0.14" stroke="var(--color-red)" strokeOpacity="0.45" />
        <rect x="136" y="58" width="28" height="4" rx="2" fill="currentColor" fillOpacity="0.2" />
        <rect x="136" y="66" width="20" height="4" rx="2" fill="currentColor" fillOpacity="0.14" />
        <circle cx="150" cy="88" r="5" stroke="var(--color-red)" strokeOpacity="0.65" />
      </svg>
    );
  }

  if (number === '02') {
    return (
      <svg viewBox="0 0 180 112" fill="none" className="project-visual-schematic" aria-hidden="true">
        <rect x="10" y="10" width="160" height="92" rx="6" stroke="currentColor" strokeOpacity="0.28" />
        <line x1="50" y1="10" x2="50" y2="102" stroke="currentColor" strokeOpacity="0.22" />
        <line x1="10" y1="28" x2="170" y2="28" stroke="currentColor" strokeOpacity="0.2" />
        <rect x="18" y="38" width="24" height="4" rx="2" fill="var(--color-red)" fillOpacity="0.7" />
        <rect x="18" y="48" width="20" height="4" rx="2" fill="currentColor" fillOpacity="0.18" />
        <rect x="18" y="58" width="22" height="4" rx="2" fill="currentColor" fillOpacity="0.14" />
        <rect x="62" y="38" width="46" height="52" rx="4" stroke="currentColor" strokeOpacity="0.25" />
        <rect x="116" y="38" width="42" height="24" rx="4" fill="var(--color-red)" fillOpacity="0.1" stroke="var(--color-red)" strokeOpacity="0.45" />
        <rect x="116" y="68" width="42" height="22" rx="4" stroke="currentColor" strokeOpacity="0.2" />
        <circle cx="22" cy="19" r="3" fill="var(--color-red)" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 112" fill="none" className="project-visual-schematic" aria-hidden="true">
      <rect x="26" y="14" width="48" height="84" rx="8" stroke="currentColor" strokeOpacity="0.24" />
      <rect x="66" y="10" width="48" height="92" rx="8" fill="var(--color-paper)" stroke="currentColor" strokeOpacity="0.38" />
      <rect x="106" y="14" width="48" height="84" rx="8" stroke="currentColor" strokeOpacity="0.24" />
      <rect x="74" y="22" width="32" height="24" rx="4" fill="var(--color-red)" fillOpacity="0.12" stroke="var(--color-red)" strokeOpacity="0.5" />
      <rect x="74" y="54" width="32" height="5" rx="2.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="74" y="64" width="22" height="4" rx="2" fill="currentColor" fillOpacity="0.14" />
      <circle cx="90" cy="84" r="6" stroke="var(--color-red)" strokeOpacity="0.65" />
      <path d="M88 84h4m-2-2v4" stroke="var(--color-red)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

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
      <div className="project-visual-top">
        <span className="project-visual-number">{number}</span>
        <span className="project-visual-status">CASE STUDY</span>
      </div>
      <ProjectSchematic number={number} />
      <div className="project-visual-message">
        <span className="project-visual-accent" />
        <span>{label}</span>
      </div>
    </div>
  );
}
