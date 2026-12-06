import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { site } from '../../content/site';
import './WorkspaceSidebar.css';

const pages = [
  { id: 'identity', label: 'Identity', sectionId: 'identity' },
  { id: 'introduction', label: 'Main Introduction', sectionId: 'main-introduction' },
  { id: 'projects', label: 'Selected Work', sectionId: 'selected-work' },
  { id: 'why', label: 'Why UI/UX Design?', sectionId: 'why-uiux' },
  { id: 'experience', label: 'Experience', sectionId: 'experience' },
  { id: 'toolkit', label: 'My Creative Toolkit', sectionId: 'creative-toolkit' },
  { id: 'about', label: 'A Little About Me', sectionId: 'about' },
  { id: 'contact', label: 'Get in Touch', sectionId: 'contact-page' },
] as const;

type PageId = (typeof pages)[number]['id'];

type LayerNode = {
  id: string;
  label: string;
  children: LayerNode[];
};

type WorkspaceSidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
  standaloneNavigation?: boolean;
};

function currentPageId(pathname: string, hash: string): PageId {
  if (hash) {
    const targetId = hash.slice(1);
    const target = document.getElementById(targetId);
    const section = target?.closest<HTMLElement>('[data-workspace-section]');
    const pageForSection = pages.find(({ sectionId }) => sectionId === section?.id);
    if (pageForSection) return pageForSection.id;
  }
  if (pathname === '/') return 'identity';
  if (pathname === '/projects' || pathname.startsWith('/projects/')) return 'projects';
  if (pathname === '/experience') return 'experience';
  if (pathname === '/contact') return 'contact';
  return 'identity';
}

function getLayerLabel(element: HTMLElement) {
  const explicitLabel = element.dataset.workspaceLayerLabel?.trim();
  if (explicitLabel) return explicitLabel;

  const ariaLabel = element.getAttribute('aria-label')?.trim();
  if (ariaLabel) return ariaLabel;

  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) {
    const label = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    if (label) return label;
  }

  const heading = element.querySelector<HTMLElement>(
    ':scope > h1, :scope > h2, :scope > h3, :scope > header h1, :scope > header h2, :scope > header h3',
  );
  return heading?.textContent?.trim() || element.id;
}

function buildLayerTree(root: HTMLElement): LayerNode[] {
  const selector = '[data-workspace-layer][id]';
  const elements = [
    ...(root.matches(selector) ? [root] : []),
    ...Array.from(root.querySelectorAll<HTMLElement>(selector)),
  ];
  const nodes = new Map<HTMLElement, LayerNode>();
  const roots: LayerNode[] = [];

  elements.forEach((element) => {
    const node: LayerNode = { id: element.id, label: getLayerLabel(element), children: [] };
    const parentElement = element.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]');
    const parent = parentElement ? nodes.get(parentElement) : undefined;

    if (parent) parent.children.push(node);
    else roots.push(node);

    nodes.set(element, node);
  });

  return roots;
}

function flattenLayers(layers: LayerNode[]): LayerNode[] {
  return layers.flatMap((layer) => [layer, ...flattenLayers(layer.children)]);
}

function findLayer(layers: LayerNode[], id: string): LayerNode | undefined {
  for (const layer of layers) {
    if (layer.id === id) return layer;
    const nestedLayer = findLayer(layer.children, id);
    if (nestedLayer) return nestedLayer;
  }
  return undefined;
}

function filterLayers(layers: LayerNode[], query: string): LayerNode[] {
  if (!query) return layers;

  return layers.flatMap((layer) => {
    const children = filterLayers(layer.children, query);
    return layer.label.toLocaleLowerCase().includes(query) || children.length > 0
      ? [{ ...layer, children }]
      : [];
  });
}

function scrollToLayer(id: string, behavior: ScrollBehavior) {
  const target = document.getElementById(id);
  if (!target) return;

  const scrollContainer = target.closest<HTMLElement>('.workspace-canvas, [data-page-scroll]');
  if (!scrollContainer) {
    target.scrollIntoView({ behavior, block: 'start' });
    return;
  }

  const containerRect = scrollContainer.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const hasRulers = scrollContainer.matches('.workspace-canvas');
  const top = scrollContainer.scrollTop + targetRect.top - containerRect.top - (hasRulers ? 24 : 0);
  const artboard = hasRulers ? scrollContainer.querySelector<HTMLElement>('.workspace-artboard') : null;
  const artboardRect = artboard?.getBoundingClientRect();
  const center = artboardRect
    ? artboardRect.left - containerRect.left + scrollContainer.scrollLeft + artboardRect.width / 2
    : scrollContainer.scrollLeft;

  scrollContainer.scrollTo({
    left: Math.max(0, center - scrollContainer.clientWidth / 2),
    top: Math.max(0, top),
    behavior,
  });
}

function HomeIcon() {
  return <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>;
}

function ProjectsIcon() {
  return (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="13" y="3" width="8" height="8" rx="1" />
      <rect x="3" y="13" width="8" height="8" rx="1" />
      <rect x="13" y="13" width="8" height="8" rx="1" />
    </>
  );
}

function ExperienceIcon() {
  return <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>;
}

function IntroductionIcon() {
  return <><path d="M5 6h14M5 12h14M5 18h9" /><path d="m17 16 2 2 3-4" /></>;
}

function ToolkitIcon() {
  return <><path d="m12 3 2.2 5.3L20 10.5l-5.8 2.2L12 18l-2.2-5.3L4 10.5l5.8-2.2L12 3Z" /><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" /></>;
}

function AboutIcon() {
  return <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>;
}

function ContactIcon() {
  return <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>;
}

function PageIcon({ pageId }: { pageId: PageId }) {
  const icon = {
    identity: <HomeIcon />,
    introduction: <IntroductionIcon />,
    projects: <ProjectsIcon />,
    why: <ExperienceIcon />,
    experience: <ExperienceIcon />,
    toolkit: <ToolkitIcon />,
    about: <AboutIcon />,
    contact: <ContactIcon />,
  }[pageId];

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icon}
    </svg>
  );
}

function SearchIcon() {
  return <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>;
}

function PanelIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      {collapsed ? <path d="M9 4v16" /> : <path d="M15 4v16" />}
    </>
  );
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return <path d={expanded ? 'm6 9 6 6 6-6' : 'm9 6 6 6-6 6'} />;
}

function LayerIcon({ isGroup }: { isGroup: boolean }) {
  return isGroup
    ? <><rect x="3.5" y="4" width="17" height="16" rx="2" /><path d="M8 4v16" /></>
    : <><rect x="5" y="5" width="14" height="14" rx="1" /><path d="M8 8h8M8 11h8" /></>;
}

function CollapseAllIcon() {
  return <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 10 4 4 4-4" /></>;
}

export function CollapsedWorkspaceHeader({ onToggle }: { onToggle: () => void }) {
  return (
    <div className="workspace-collapsed-header">
      <span className="workspace-mark workspace-collapsed-mark" aria-hidden="true">H</span>
      <strong>{site.name}</strong>
      <span className="workspace-free-badge">Free</span>
      <button type="button" aria-label="Reopen sidebar" onClick={onToggle} className="workspace-icon-button workspace-reopen-button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <PanelIcon collapsed />
        </svg>
      </button>
    </div>
  );
}

function LayerRows({
  layers,
  depth,
  expandedLayerIds,
  selectedLayerId,
  query,
  onToggleLayer,
  onSelectLayer,
}: {
  layers: LayerNode[];
  depth: number;
  expandedLayerIds: Set<string>;
  selectedLayerId: string | null;
  query: string;
  onToggleLayer: (id: string) => void;
  onSelectLayer: (id: string) => void;
}) {
  return (
    <ul className="workspace-layer-tree" role={depth === 0 ? 'tree' : 'group'}>
      {layers.map((layer) => {
        const hasChildren = layer.children.length > 0;
        const expanded = query ? true : expandedLayerIds.has(layer.id);
        const selected = selectedLayerId === layer.id;

        return (
          <li key={layer.id} className="workspace-layer-node" role="treeitem" aria-expanded={hasChildren ? expanded : undefined} aria-selected={selected}>
            <div className={`workspace-layer-row${selected ? ' is-selected' : ''}`} style={{ paddingLeft: `${8 + depth * 14}px` }}>
              <button
                type="button"
                className="workspace-layer-disclosure"
                aria-label={`${expanded ? 'Collapse' : 'Expand'} ${layer.label}`}
                aria-expanded={hasChildren ? expanded : undefined}
                disabled={!hasChildren}
                onClick={() => onToggleLayer(layer.id)}
              >
                {hasChildren ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <ChevronIcon expanded={expanded} />
                  </svg>
                ) : <span />}
              </button>
              <button
                type="button"
                className="workspace-layer-select"
                aria-pressed={selected}
                onClick={() => onSelectLayer(layer.id)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <LayerIcon isGroup={hasChildren} />
                </svg>
                <span>{layer.label}</span>
              </button>
            </div>
            {hasChildren && expanded && (
              <LayerRows
                layers={layer.children}
                depth={depth + 1}
                expandedLayerIds={expandedLayerIds}
                selectedLayerId={selectedLayerId}
                query={query}
                onToggleLayer={onToggleLayer}
                onSelectLayer={onSelectLayer}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function WorkspaceSidebar({
  collapsed,
  onToggle,
  standaloneNavigation = false,
}: WorkspaceSidebarProps) {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchQueryRef = useRef('');
  const selectedLayerIdRef = useRef<string | null>(null);
  const visibleLayerIdsRef = useRef<Set<string>>(new Set());
  const manualLayerSelectionRef = useRef(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [layers, setLayers] = useState<LayerNode[]>([]);
  const [expandedLayerIds, setExpandedLayerIds] = useState<Set<string> | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [contentHighlightedLayerId, setContentHighlightedLayerId] = useState<string | null>(null);
  const [activePageId, setActivePageId] = useState<PageId>(() => currentPageId(pathname, hash));
  const normalisedQuery = query.trim().toLocaleLowerCase();

  useEffect(() => {
    setActivePageId(currentPageId(pathname, hash));
  }, [pathname, hash]);

  useEffect(() => {
    searchQueryRef.current = normalisedQuery;
  }, [normalisedQuery]);

  const filteredPages = useMemo(
    () => pages.filter(({ label }) => label.toLocaleLowerCase().includes(normalisedQuery)),
    [normalisedQuery],
  );

  const activePage = pages.find(({ id }) => id === activePageId) ?? pages[0];
  const activePageLayer = findLayer(layers, activePage.sectionId);
  const pageLayers = useMemo(
    () => activePageLayer ? [activePageLayer] : standaloneNavigation ? layers : [],
    [activePageLayer, layers, standaloneNavigation],
  );
  const filteredLayers = useMemo(
    () => filterLayers(pageLayers, normalisedQuery),
    [normalisedQuery, pageLayers],
  );
  const collapsibleLayerIds = useMemo(
    () => flattenLayers(pageLayers).filter(({ children }) => children.length > 0).map(({ id }) => id),
    [pageLayers],
  );
  const allCollapsibleLayerIds = useMemo(
    () => flattenLayers(layers).filter(({ children }) => children.length > 0).map(({ id }) => id),
    [layers],
  );
  const visibleExpandedLayerIds = expandedLayerIds ?? new Set(allCollapsibleLayerIds);
  const hasExpandedLayers = !normalisedQuery
    && collapsibleLayerIds.some((id) => visibleExpandedLayerIds.has(id));

  useEffect(() => {
    selectedLayerIdRef.current = selectedLayerId;
  }, [selectedLayerId]);

  useEffect(() => {
    visibleLayerIdsRef.current = new Set(flattenLayers(pageLayers).map(({ id }) => id));
  }, [pageLayers]);

  useEffect(() => {
    const canvas = document.querySelector<HTMLElement>('.workspace-canvas, .workspace-route-main');
    canvas?.querySelectorAll<HTMLElement>('.is-layer-target-selected').forEach((element) => {
      element.classList.remove('is-layer-target-selected');
    });
    const target = contentHighlightedLayerId
      ? document.getElementById(contentHighlightedLayerId)
      : null;
    if (canvas && target instanceof HTMLElement && canvas.contains(target)) {
      target.classList.add('is-layer-target-selected');
    }
  }, [contentHighlightedLayerId, layers]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-workspace-page-layers]');
    const tree = root ? buildLayerTree(root) : [];
    const hashId = hash.slice(1);
    const routePage = pages.find(({ id }) => id === currentPageId(pathname, hash)) ?? pages[0];
    const routePageLayer = findLayer(tree, routePage.sectionId);
    const availableLayers = routePageLayer ? [routePageLayer] : standaloneNavigation ? tree : [];
    const hashLayer = findLayer(availableLayers, hashId);
    const initiallySelectedId = hashLayer
      ? hashId
      : routePageLayer?.id ?? null;
    setLayers(tree);
    visibleLayerIdsRef.current = new Set(flattenLayers(availableLayers).map(({ id }) => id));
    selectedLayerIdRef.current = initiallySelectedId;
    setSelectedLayerId(initiallySelectedId);
    manualLayerSelectionRef.current = Boolean(hashLayer);
    setContentHighlightedLayerId(hashLayer?.id ?? null);

    let frame = 0;
    if (hashId && findLayer(availableLayers, hashId)) {
      frame = window.requestAnimationFrame(() => {
        const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        scrollToLayer(hashId, behavior);
      });
    } else if (pathname === '/' && !hashId) {
      frame = window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event('workspace:reset-canvas'));
      });
    }

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash, standaloneNavigation]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-workspace-page-layers]');
    if (!root || !pageLayers.length || !('IntersectionObserver' in window)) return;

    const selector = '[data-workspace-layer][id]';
    const targets = flattenLayers(pageLayers)
      .map(({ id }) => document.getElementById(id))
      .filter((target): target is HTMLElement => target instanceof HTMLElement);
    visibleLayerIdsRef.current = new Set(targets.map(({ id }) => id));
    const scrollContainer = root.closest<HTMLElement>('.workspace-canvas, [data-page-scroll]');
    const overflowY = scrollContainer ? getComputedStyle(scrollContainer).overflowY : 'visible';
    const observerRoot = scrollContainer && ['auto', 'scroll'].includes(overflowY) ? scrollContainer : null;
    const depths = new Map(targets.map((target) => {
      let depth = 0;
      let parent = target.parentElement?.closest<HTMLElement>(selector);
      while (parent && root.contains(parent)) {
        depth += 1;
        parent = parent.parentElement?.closest<HTMLElement>(selector);
      }
      return [target, depth] as const;
    }));
    const visibleEntries = new Map<Element, IntersectionObserverEntry>();
    const observer = new IntersectionObserver(
      (entries) => {
        if (searchQueryRef.current) return;
        entries.forEach((entry) => {
          const targetId = (entry.target as HTMLElement).id;
          if (!visibleLayerIdsRef.current.has(targetId)) {
            visibleEntries.delete(entry.target);
          } else if (entry.isIntersecting) visibleEntries.set(entry.target, entry);
          else visibleEntries.delete(entry.target);
        });
        const selectedTarget = selectedLayerIdRef.current
          ? document.getElementById(selectedLayerIdRef.current)
          : null;
        if (
          manualLayerSelectionRef.current &&
          selectedTarget &&
          visibleEntries.has(selectedTarget)
        ) return;
        const visible = [...visibleEntries.values()].sort((a, b) => {
          const depthA = depths.get(a.target as HTMLElement) ?? 0;
          const depthB = depths.get(b.target as HTMLElement) ?? 0;
          return depthB - depthA || a.boundingClientRect.top - b.boundingClientRect.top;
        })[0];
        if (visible) {
          const visibleId = (visible.target as HTMLElement).id;
          selectedLayerIdRef.current = visibleId;
          manualLayerSelectionRef.current = false;
          setSelectedLayerId(visibleId);
        }
      },
      { root: observerRoot, rootMargin: '-10% 0px -10% 0px', threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [activePageId, layers, pageLayers]);

  useEffect(() => {
    const canvas = document.querySelector<HTMLElement>('.workspace-canvas');
    if (!canvas) return;

    let frame = 0;
    const updatePageFromScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const marker = canvas.getBoundingClientRect().top + 48;
        const sections = Array.from(
          canvas.querySelectorAll<HTMLElement>('[data-workspace-section][id]'),
        );
        if (!sections.length) return;

        const current = sections.find((section) => {
          const rect = section.getBoundingClientRect();
          return rect.top <= marker && rect.bottom > marker;
        });
        const nearest = current ?? sections.reduce((closest, section) => {
          const distance = Math.abs(section.getBoundingClientRect().top - marker);
          return distance < Math.abs(closest.getBoundingClientRect().top - marker)
            ? section
            : closest;
        });
        const page = pages.find(({ sectionId }) => sectionId === nearest.id);
        if (page) {
          setActivePageId((current) => {
            if (current !== page.id) manualLayerSelectionRef.current = false;
            return page.id;
          });
        }
      });
    };

    canvas.addEventListener('scroll', updatePageFromScroll, { passive: true });
    updatePageFromScroll();
    return () => {
      window.cancelAnimationFrame(frame);
      canvas.removeEventListener('scroll', updatePageFromScroll);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (collapsed || !window.matchMedia('(max-width: 760px)').matches) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onToggle();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [collapsed, onToggle]);

  const handlePageClick = () => {
    if (window.matchMedia('(max-width: 760px)').matches && !collapsed) onToggle();
  };

  const selectPage = (pageId: PageId) => {
    const page = pages.find(({ id }) => id === pageId);
    if (!page) return;

    if (standaloneNavigation) {
      const target = {
        identity: '/',
        introduction: '/#main-introduction',
        projects: '/projects',
        why: '/#why-uiux',
        experience: '/experience',
        toolkit: '/#creative-toolkit',
        about: '/#about',
        contact: '/contact',
      }[page.id];
      handlePageClick();
      navigate(target);
      return;
    }

    setActivePageId(pageId);
    manualLayerSelectionRef.current = false;
    setContentHighlightedLayerId(null);
    selectedLayerIdRef.current = page.sectionId;
    setSelectedLayerId(page.sectionId);
    const canvas = document.querySelector<HTMLElement>('.workspace-canvas');
    const target = document.getElementById(page.sectionId);
    if (canvas && target) {
      const canvasRect = canvas.getBoundingClientRect();
      const artboard = canvas.querySelector<HTMLElement>('.workspace-artboard');
      const artboardRect = artboard?.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const top = canvas.scrollTop + targetRect.top - canvasRect.top - 24;
      const center = artboardRect
        ? artboardRect.left - canvasRect.left + canvas.scrollLeft + artboardRect.width / 2
        : canvas.scrollLeft;
      const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
      canvas.scrollTo({
        left: Math.max(0, center - canvas.clientWidth / 2),
        top: Math.max(0, top),
        behavior,
      });
    }
    handlePageClick();
  };

  const handleIdentityClick = () => {
    handlePageClick();
    window.dispatchEvent(new Event('workspace:reset-canvas'));
  };

  const selectLayer = (id: string) => {
    manualLayerSelectionRef.current = true;
    selectedLayerIdRef.current = id;
    setSelectedLayerId(id);
    setContentHighlightedLayerId(id);
    const targetHash = `#${encodeURIComponent(id)}`;
    if (hash === targetHash) {
      const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      scrollToLayer(id, behavior);
    } else {
      navigate(`${pathname}${targetHash}`);
    }
    if (window.matchMedia('(max-width: 760px)').matches && !collapsed) onToggle();
  };

  const toggleLayer = (id: string) => {
    setExpandedLayerIds((current) => {
      const next = new Set(current ?? allCollapsibleLayerIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const collapseAllLayers = () => {
    setExpandedLayerIds((current) => {
      const next = new Set(current ?? allCollapsibleLayerIds);
      collapsibleLayerIds.forEach((id) => next.delete(id));
      return next;
    });
  };

  const toggleSearch = () => {
    setSearchOpen((open) => !open);
    setQuery('');
  };

  return (
    <div className={`workspace-sidebar-area${collapsed ? ' is-collapsed' : ''}`}>
      <aside className="workspace-page-panel" aria-label="Portfolio sidebar" aria-hidden={collapsed} inert={collapsed}>
        <header className="workspace-sidebar-header">
          <Link to="/" className="workspace-sidebar-identity" onClick={handleIdentityClick}>
            <strong>{site.name}</strong>
            <span>{site.role}</span>
          </Link>
          <button type="button" aria-label="Collapse sidebar" title="Collapse sidebar" onClick={onToggle} className="workspace-icon-button workspace-collapse-button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <PanelIcon collapsed={false} />
            </svg>
          </button>
        </header>

        <div className="workspace-pages-panel">
          <div className="workspace-panel-heading">
            <h2>Pages</h2>
            <div className="workspace-panel-actions">
              <button type="button" aria-label={searchOpen ? 'Close search' : 'Search pages and layers'} aria-expanded={searchOpen} onClick={toggleSearch} className={`workspace-icon-button${searchOpen ? ' is-active' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <SearchIcon />
                </svg>
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="workspace-search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <SearchIcon />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                placeholder="Search pages and layers"
                aria-label="Search pages and layers"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.stopPropagation();
                    toggleSearch();
                  }
                }}
              />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="workspace-search-clear">
                  ×
                </button>
              )}
            </div>
          )}

          <nav aria-label="Pages" className="workspace-page-nav">
            {filteredPages.length ? filteredPages.map(({ id, label }) => {
              const active = activePageId === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  className={`workspace-page-link${active ? ' is-active' : ''}`}
                  onClick={() => selectPage(id)}
                >
                  <span className="workspace-page-icon"><PageIcon pageId={id} /></span>
                  {label}
                </button>
              );
            }) : <p className="workspace-search-empty">No matching pages</p>}
          </nav>
        </div>

        <div className="workspace-layers-panel">
          <div className="workspace-layers-heading">
            <h2>Layers</h2>
            <div className="workspace-layers-heading-actions">
              {hasExpandedLayers && (
                <button
                  type="button"
                  className="workspace-icon-button workspace-collapse-all"
                  aria-label="Collapse all layers"
                  title="Collapse all layers"
                  onClick={collapseAllLayers}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <CollapseAllIcon />
                  </svg>
                </button>
              )}
            </div>
          </div>
          {filteredLayers.length ? (
            <LayerRows
              layers={filteredLayers}
              depth={0}
              expandedLayerIds={visibleExpandedLayerIds}
              selectedLayerId={selectedLayerId}
              query={normalisedQuery}
              onToggleLayer={toggleLayer}
              onSelectLayer={selectLayer}
            />
          ) : (
            <p className="workspace-search-empty">{normalisedQuery ? 'No matching layers' : 'No layers on this page'}</p>
          )}
        </div>

        <button type="button" className="workspace-mobile-scrim" aria-label="Close sidebar" onClick={onToggle} />
      </aside>
    </div>
  );
}
