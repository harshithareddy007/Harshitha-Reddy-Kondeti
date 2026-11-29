# Portfolio — Harshitha Reddy Kondeti

React + TypeScript + Tailwind CSS v4 (Vite). Routing with React Router. Fonts are self-hosted via Fontsource (DM Sans, Yellowtail).

## Run

```bash
npm install
npm run dev      # development
npm run build    # type-check + production build
npm run preview  # serve the production build
```

## Where things live

| Path | What it is |
|---|---|
| `src/index.css` | Design tokens (colours, type scale, radii, shadow, motion) and base styles |
| `src/content/site.ts` | All copy and facts from the resume. Edit content here |
| `src/components/layout/` | AppShell, Sidebar, Profile, TopNav, MobileHeader, MobileMenu, SocialLinks, SkipLink |
| `src/components/ui/` | ButtonLink, Chip, PageHeading |
| `src/pages/` | Home, NotFound, StagePlaceholder (temporary) |
| `src/hooks/useRouteEffects.ts` | Page title, scroll reset and focus on route change |

## Profile assets

- **Photo:** replace `public/images/profile.jpg` with your profile photograph. The path is configured as `photo` in `src/content/site.ts`.
- **Resume PDF:** replace `public/resume.pdf` with your resume. The sidebar Resume link opens it in a new tab; its path is configured as `resumeUrl` in `src/content/site.ts`.

## Deployment

- **Hosting:** this is a single-page app, so configure the host to serve `index.html` for unknown paths (otherwise refreshing `/projects` returns 404).

## Design rules

- Only the approved palette exists; Tailwind's default colours are switched off.
- Spacing uses Tailwind's default 4px scale, which matches the approved spacing scale.
- Yellowtail is for the script accent only, never body text, nav or buttons.
