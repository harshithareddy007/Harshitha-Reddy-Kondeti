export interface ProjectCaseStudySection {
  title: string;
  description: string;
  visualPlaceholder?: string;
}

export interface PortfolioProject {
  number: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  introduction: string;
  caseStudySections: ProjectCaseStudySection[];
}

const placeholderCaseStudySections: ProjectCaseStudySection[] = [
  {
    title: 'Project overview',
    description: 'Project scope and context will be added when this case study is ready to share.',
  },
  {
    title: 'Problem / opportunity',
    description: 'Problem framing and opportunity details will be added here.',
  },
  {
    title: 'Design process',
    description: 'Project-specific process details will be added here.',
  },
  {
    title: 'Wireframes and design explorations',
    description: 'Wireframes and design exploration details will be added here.',
    visualPlaceholder: 'Wireframes and explorations coming soon',
  },
  {
    title: 'Final interface',
    description: 'Final interface details will be added when the work is ready to present.',
    visualPlaceholder: 'Final interface images coming soon',
  },
  {
    title: 'Key design decisions',
    description: 'Key design decisions will be documented here.',
  },
];

const placeholderIntroduction =
  'This is a temporary case-study page. Project-specific details will be added when the work is ready to share.';

export const projects: PortfolioProject[] = [
  {
    number: '01',
    slug: 'digital-experience',
    title: 'Digital Experience',
    category: 'UI/UX Design · Mobile / Web',
    description: 'A placeholder project introduction. Detailed case study coming soon.',
    introduction: placeholderIntroduction,
    caseStudySections: placeholderCaseStudySections,
  },
  {
    number: '02',
    slug: 'product-design',
    title: 'Product Design',
    category: 'Product Design · Web Application',
    description: 'A placeholder project introduction. Detailed case study coming soon.',
    introduction: placeholderIntroduction,
    caseStudySections: placeholderCaseStudySections,
  },
  {
    number: '03',
    slug: 'interface-exploration',
    title: 'Interface Exploration',
    category: 'UI Design · Mobile Application',
    description: 'A placeholder project introduction. Detailed case study coming soon.',
    introduction: placeholderIntroduction,
    caseStudySections: placeholderCaseStudySections,
  },
];
