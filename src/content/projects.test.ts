import { describe, expect, it } from 'vitest';
import { projects } from './projects';

describe('project case-study catalog', () => {
  it('provides three distinct project routes with complete preview content', () => {
    expect(projects.map(({ slug }) => slug)).toEqual([
      'digital-experience',
      'product-design',
      'interface-exploration',
    ]);

    expect(new Set(projects.map(({ slug }) => slug)).size).toBe(projects.length);
    expect(
      projects.every(
        ({ number, title, category, description }) =>
          number && title && category && description,
      ),
    ).toBe(true);
  });

  it('provides clearly marked placeholder content for each case study', () => {
    for (const project of projects) {
      expect(project.introduction).toMatch(/temporary case-study page/i);
      expect(project.caseStudySections.map(({ title }) => title)).toEqual([
        'Project overview',
        'Problem / opportunity',
        'Design process',
        'Wireframes and design explorations',
        'Final interface',
        'Key design decisions',
      ]);
    }
  });
});
