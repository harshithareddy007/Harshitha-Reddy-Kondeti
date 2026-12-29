import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { site } from '../../content/site';
import './WorkspaceSidebar.css';

const pages = [{ id: 'page-1', label: 'Page 1' }] as const;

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
  const skipRoot = root.matches('[data-workspace-page-layers][data-workspace-layer][id]');
  const elements = [
    ...(!skipRoot && root.matches(selector) ? [root] : []),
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
    target.scrollIntoView({ behavior, block: 'center', inline: 'center' });
    return;
  }

  const containerRect = scrollContainer.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const hasRulers = Boolean(scrollContainer.querySelector('.workspace-rulers'));
  const rulerTopOffset = hasRulers ? 24 : 0;
  const rulerLeftOffset = hasRulers ? 25 : 0;

  const visibleWidth = Math.max(1, scrollContainer.clientWidth - rulerLeftOffset);
  const visibleHeight = Math.max(1, scrollContainer.clientHeight - rulerTopOffset);
  const visibleTop = containerRect.top + rulerTopOffset;
  const visibleBottom = containerRect.bottom;

  const elementLeft = targetRect.left - containerRect.left + scrollContainer.scrollLeft;
  const elementTop = targetRect.top - containerRect.top + scrollContainer.scrollTop;
  const elementCenterX = elementLeft + targetRect.width / 2;
  const elementCenterY = elementTop + targetRect.height / 2;

  const desiredLeft = elementCenterX - (rulerLeftOffset + visibleWidth / 2);
  let desiredTop = scrollContainer.scrollTop;

  if (targetRect.height <= visibleHeight - 48) {
    desiredTop = elementCenterY - (rulerTopOffset + visibleHeight / 2);
  } else {
    const alreadyInView = targetRect.top < visibleBottom - 48 && targetRect.bottom > visibleTop + 48;
    if (!alreadyInView) {
      desiredTop = elementTop - rulerTopOffset - 24;
    }
  }

  const maxScrollLeft = Math.max(0, scrollContainer.scrollWidth - scrollContainer.clientWidth);
  const maxScrollTop = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
  const nextLeft = Math.min(maxScrollLeft, Math.max(0, desiredLeft));
  const nextTop = Math.min(maxScrollTop, Math.max(0, desiredTop));

  if (Math.abs(nextLeft - scrollContainer.scrollLeft) < 1 && Math.abs(nextTop - scrollContainer.scrollTop) < 1) {
    return;
  }

  scrollContainer.scrollTo({
    left: nextLeft,
    top: nextTop,
    behavior,
  });
}

function SearchIcon() {
  return <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>;
}

function PlusIcon() {
  return <path d="M12 5v14M5 12h14" />;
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
    ? <path d="M8 3.5v17M16 3.5v17M3.5 8h17M3.5 16h17" />
    : <rect x="4.5" y="4.5" width="15" height="15" rx="2" />;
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
      <button
        type="button"
        aria-label="Show/Hide UI (Ctrl + \)"
        title="Show/Hide UI (Ctrl + \)"
        data-tooltip="Show/Hide UI (Ctrl + \)"
        onClick={onToggle}
        className="workspace-icon-button workspace-reopen-button"
      >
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
  const selectionSourceRef = useRef<'sidebar' | 'canvas' | 'clear'>('clear');
  const programmaticScrollUntilRef = useRef<number>(0);
  const isTextEditingRef = useRef(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [layers, setLayers] = useState<LayerNode[]>([]);
  const [expandedLayerIds, setExpandedLayerIds] = useState<Set<string>>(() => new Set());
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [scrollSpyLayerId, setScrollSpyLayerId] = useState<string | null>(null);
  const [contentHighlightedLayerId, setContentHighlightedLayerId] = useState<string | null>(null);
  const activePageId: PageId = 'page-1';
  const normalisedQuery = query.trim().toLocaleLowerCase();

  const filteredPages = useMemo(
    () => pages.filter(({ label }) => label.toLocaleLowerCase().includes(normalisedQuery)),
    [normalisedQuery],
  );

  const pageLayers = layers;
  const filteredLayers = useMemo(
    () => filterLayers(pageLayers, normalisedQuery),
    [normalisedQuery, pageLayers],
  );
  const collapsibleLayerIds = useMemo(
    () => flattenLayers(pageLayers).filter(({ children }) => children.length > 0).map(({ id }) => id),
    [pageLayers],
  );
  const visibleExpandedLayerIds = expandedLayerIds;
  const activeSidebarLayerId = selectedLayerId ?? scrollSpyLayerId;
  const hasExpandedLayers = !normalisedQuery
    && collapsibleLayerIds.some((id) => visibleExpandedLayerIds.has(id));

  useEffect(() => {
    const canvas = document.querySelector<HTMLElement>('.workspace-canvas, .workspace-route-main');
    canvas?.querySelectorAll<HTMLElement>('.is-layer-target-selected').forEach((element) => {
      element.classList.remove('is-layer-target-selected');
    });
    const target = contentHighlightedLayerId
      ? document.getElementById(contentHighlightedLayerId)
      : null;
    const validTarget = Boolean(canvas && target instanceof HTMLElement && canvas.contains(target));
    if (validTarget && target) {
      target.classList.add('is-layer-target-selected');
    }
    window.dispatchEvent(
      new CustomEvent('workspace:layer-selection-changed', {
        detail: {
          layerId: validTarget ? contentHighlightedLayerId : null,
          source: validTarget ? selectionSourceRef.current : 'clear',
        },
      }),
    );
  }, [contentHighlightedLayerId, layers]);

  useEffect(() => {
    const handleClearSelection = () => {
      selectionSourceRef.current = 'clear';
      setSelectedLayerId(null);
      setContentHighlightedLayerId(null);
    };
    const handleExternalSelect = (event: Event) => {
      const detail = (event as CustomEvent<{ layerId?: string; centerOnCanvas?: boolean }>).detail;
      const layerId = detail?.layerId;
      if (!layerId) return;

      const target = document.getElementById(layerId);
      setExpandedLayerIds((current) => {
        if (!target) return current;
        const next = new Set(current);
        let ancestor = target.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]');
        while (ancestor && !ancestor.matches('[data-workspace-page-layers]')) {
          next.add(ancestor.id);
          ancestor = ancestor.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]');
        }
        return next;
      });

      selectionSourceRef.current = detail?.centerOnCanvas ? 'sidebar' : 'canvas';
      setSelectedLayerId(layerId);
      setContentHighlightedLayerId(layerId);
      if (detail?.centerOnCanvas) {
        programmaticScrollUntilRef.current = Date.now() + 750;
        const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        scrollToLayer(layerId, behavior);
      }
    };

    const handleTextEditingChange = (event: Event) => {
      const editingId = (event as CustomEvent<{ layerId: string | null }>).detail?.layerId ?? null;
      isTextEditingRef.current = Boolean(editingId);
    };

    window.addEventListener('workspace:clear-layer-selection', handleClearSelection);
    window.addEventListener('workspace:select-layer', handleExternalSelect);
    window.addEventListener('workspace:text-editing-changed', handleTextEditingChange);
    return () => {
      window.removeEventListener('workspace:clear-layer-selection', handleClearSelection);
      window.removeEventListener('workspace:select-layer', handleExternalSelect);
      window.removeEventListener('workspace:text-editing-changed', handleTextEditingChange);
    };
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-workspace-page-layers]');
    const tree = root ? buildLayerTree(root) : [];
    const hashId = hash.slice(1);
    selectionSourceRef.current = 'clear';
    setLayers(tree);
    setExpandedLayerIds(new Set());
    setSelectedLayerId(null);
    setScrollSpyLayerId(tree[0]?.id ?? null);
    setContentHighlightedLayerId(null);

    let frame = 0;
    if (hashId && findLayer(tree, hashId)) {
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

  const selectPage = (_pageId: PageId) => {
    if (standaloneNavigation) {
      handlePageClick();
      navigate('/');
      return;
    }

    window.dispatchEvent(new Event('workspace:reset-canvas'));
    handlePageClick();
  };

  const handleIdentityClick = () => {
    handlePageClick();
    window.dispatchEvent(new Event('workspace:reset-canvas'));
  };

  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>('.workspace-canvas, [data-page-scroll]');
    const sectionRoot = document.querySelector<HTMLElement>('[data-workspace-page-layers]');
    const sections = sectionRoot
      ? Array.from(sectionRoot.querySelectorAll<HTMLElement>('[data-workspace-section][id]'))
      : [];

    if (!scroller || sections.length === 0) return;

    const entryMap = new Map<string, IntersectionObserverEntry>();
    const pickActiveSection = () => {
      let bestId: string | null = null;
      let bestRatio = -1;
      let bestTop = Number.POSITIVE_INFINITY;

      for (const section of sections) {
        const entry = entryMap.get(section.id);
        if (!entry || !entry.isIntersecting) continue;
        const ratio = entry.intersectionRatio;
        const topDist = Math.abs(entry.boundingClientRect.top - entry.rootBounds!.top);
        if (ratio > bestRatio + 0.08 || (Math.abs(ratio - bestRatio) <= 0.08 && topDist < bestTop)) {
          bestRatio = ratio;
          bestTop = topDist;
          bestId = section.id;
        }
      }

      if (bestId) {
        setScrollSpyLayerId(bestId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entryMap.set((entry.target as HTMLElement).id, entry);
        });
        pickActiveSection();
      },
      {
        root: scroller,
        threshold: [0, 0.12, 0.28, 0.5, 0.75],
        rootMargin: '-8% 0px -36% 0px',
      },
    );

    sections.forEach((section) => observer.observe(section));

    const handleManualScroll = () => {
      if (Date.now() <= programmaticScrollUntilRef.current || isTextEditingRef.current) return;
      setSelectedLayerId((current) => (current ? null : current));
    };

    scroller.addEventListener('scroll', handleManualScroll, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', handleManualScroll);
    };
  }, [layers, pathname, standaloneNavigation]);

  const selectLayer = (id: string) => {
    selectionSourceRef.current = 'sidebar';
    programmaticScrollUntilRef.current = Date.now() + 750;
    setExpandedLayerIds((current) => {
      const target = document.getElementById(id);
      if (!target) return current;
      const next = new Set(current);
      let ancestor = target.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]');
      while (ancestor && !ancestor.matches('[data-workspace-page-layers]')) {
        next.add(ancestor.id);
        ancestor = ancestor.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]');
      }
      return next;
    });
    setSelectedLayerId(id);
    setScrollSpyLayerId(id);
    setContentHighlightedLayerId(id);
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    scrollToLayer(id, behavior);
    if (window.matchMedia('(max-width: 760px)').matches && !collapsed) onToggle();
  };

  const toggleLayer = (id: string) => {
    setExpandedLayerIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const collapseAllLayers = () => {
    setExpandedLayerIds(new Set());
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
          <button
            type="button"
            aria-label="Show/Hide UI (Ctrl + \)"
            title="Show/Hide UI (Ctrl + \)"
            data-tooltip="Show/Hide UI (Ctrl + \)"
            onClick={onToggle}
            className="workspace-icon-button workspace-collapse-button"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <PanelIcon collapsed={false} />
            </svg>
          </button>
        </header>

        <div className="workspace-pages-panel">
          <div className="workspace-panel-heading">
            <h2>Pages</h2>
            <div className="workspace-panel-actions">
              <button
                type="button"
                aria-label={searchOpen ? 'Close search' : 'Search pages and layers'}
                aria-expanded={searchOpen}
                onClick={toggleSearch}
                className={`workspace-icon-button${searchOpen ? ' is-active' : ''}`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <SearchIcon />
                </svg>
              </button>
              <button
                type="button"
                disabled
                aria-label="Portfolio pages are fixed"
                title="Portfolio pages are fixed"
                className="workspace-icon-button workspace-add-page-button"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <PlusIcon />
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
              selectedLayerId={activeSidebarLayerId}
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
