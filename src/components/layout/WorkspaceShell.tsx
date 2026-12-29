import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../../content/site';
import { CollapsedWorkspaceHeader, WorkspaceSidebar } from './WorkspaceSidebar';

export type InspectorTab = 'design' | 'prototype';

type InspectedLayerInfo =
  | {
      kind: 'text';
      id: string;
      label: string;
      width: number;
      height: number;
      fontFamily: string;
      fontSize: string;
      fontWeight: string;
      lineHeight: string;
      letterSpacing: string;
      textAlign: string;
      colorHex: string;
      colorOpacity: number;
    }
  | {
      kind: 'image';
      id: string;
      label: string;
      width: number;
      height: number;
      aspectRatio: string;
      objectFit: string;
      objectPosition: string;
      naturalSize: string;
    }
  | {
      kind: 'container';
      id: string;
      label: string;
      width: number;
      height: number;
      backgroundHex: string;
      backgroundOpacity: number;
      padding: string;
      display: string;
      gap: string;
    };

function formatPxValue(raw: string): string {
  if (!raw || raw === 'normal' || raw === 'auto') return raw || 'Auto';
  const match = /^(-?\d+(?:\.\d+)?)px$/.exec(raw.trim());
  if (!match) return raw;
  const num = Number(match[1]);
  return Number.isInteger(num) ? `${num}px` : `${Number(num.toFixed(1))}px`;
}

function parseCssColor(raw: string): { hex: string; opacity: number } {
  const match = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(raw.trim());
  if (!match) return { hex: raw || 'None', opacity: 100 };
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (a === 0) return { hex: 'Transparent', opacity: 0 };
  const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  return { hex, opacity: Math.round(a * 100) };
}

function formatFontFamilyName(raw: string): string {
  const first = raw.split(',')[0]?.trim() ?? raw;
  return first.replace(/^["']|["']$/g, '') || 'System UI';
}

function formatPadding(style: CSSStyleDeclaration): string {
  const top = formatPxValue(style.paddingTop);
  const right = formatPxValue(style.paddingRight);
  const bottom = formatPxValue(style.paddingBottom);
  const left = formatPxValue(style.paddingLeft);
  if (top === right && right === bottom && bottom === left) return top;
  if (top === bottom && left === right) return `${top} ${right}`;
  return `${top} ${right} ${bottom} ${left}`;
}

function getLayerDisplayLabel(element: HTMLElement): string {
  const explicit = element.dataset.workspaceLayerLabel?.trim();
  if (explicit) return explicit;
  const aria = element.getAttribute('aria-label')?.trim();
  if (aria) return aria;
  return element.id;
}

function classifyLayerElement(element: HTMLElement): 'image' | 'text' | 'container' {
  if (element.tagName === 'IMG') return 'image';
  if (element.children.length === 1 && element.firstElementChild?.tagName === 'IMG') return 'image';
  if (
    !element.querySelector('[data-workspace-layer]') &&
    !element.querySelector('img, video, svg') &&
    element.matches('h1, h2, h3, h4, h5, h6, p, span, a, label, li, div') &&
    !element.matches('section, header, footer, ul, ol')
  ) {
    return 'text';
  }
  return 'container';
}

function inspectLayerElement(element: HTMLElement): InspectedLayerInfo {
  const rect = element.getBoundingClientRect();
  const width = Math.round(rect.width);
  const height = Math.round(rect.height);
  const label = getLayerDisplayLabel(element);
  const kind = classifyLayerElement(element);

  if (kind === 'image') {
    const img = element.tagName === 'IMG'
      ? (element as HTMLImageElement)
      : element.querySelector<HTMLImageElement>('img');
    const wrapperStyle = window.getComputedStyle(element);
    const imgStyle = img ? window.getComputedStyle(img) : wrapperStyle;
    const rawAspect = wrapperStyle.aspectRatio;
    const computedRatio = rawAspect && rawAspect !== 'auto'
      ? rawAspect
      : height > 0
        ? `${Number((width / height).toFixed(2))}`
        : 'Auto';
    return {
      kind: 'image',
      id: element.id,
      label,
      width,
      height,
      aspectRatio: computedRatio,
      objectFit: imgStyle.objectFit || 'fill',
      objectPosition: imgStyle.objectPosition || '50% 50%',
      naturalSize: img && img.naturalWidth ? `${img.naturalWidth} × ${img.naturalHeight}px` : '—',
    };
  }

  if (kind === 'text') {
    const textSample = element.querySelector<HTMLElement>('p, h1, h2, h3, h4, span') ?? element;
    const textStyle = window.getComputedStyle(textSample);
    const { hex, opacity } = parseCssColor(textStyle.color);
    return {
      kind: 'text',
      id: element.id,
      label,
      width,
      height,
      fontFamily: formatFontFamilyName(textStyle.fontFamily),
      fontSize: formatPxValue(textStyle.fontSize),
      fontWeight: textStyle.fontWeight || '400',
      lineHeight: formatPxValue(textStyle.lineHeight),
      letterSpacing: textStyle.letterSpacing === 'normal' ? '0px' : formatPxValue(textStyle.letterSpacing),
      textAlign: textStyle.textAlign || 'left',
      colorHex: hex,
      colorOpacity: opacity,
    };
  }

  const style = window.getComputedStyle(element);
  const { hex, opacity } = parseCssColor(style.backgroundColor);
  const innerContent = element.matches('.workspace-home-section') && element.firstElementChild instanceof HTMLElement
    ? window.getComputedStyle(element.firstElementChild)
    : null;
  const ownPadding = formatPadding(style);
  const effectivePadding = ownPadding === '0px' && innerContent ? formatPadding(innerContent) : ownPadding;
  const gapValue = style.gap && style.gap !== 'normal' ? formatPxValue(style.gap) : '0px';

  return {
    kind: 'container',
    id: element.id,
    label,
    width,
    height,
    backgroundHex: hex,
    backgroundOpacity: opacity,
    padding: effectivePadding,
    display: style.display || 'block',
    gap: gapValue,
  };
}
type HelpTabId =
  | 'essential'
  | 'tools'
  | 'view'
  | 'selection'
  | 'canvas'
  | 'navigation'
  | 'why'
  | 'about';

type ShortcutEntry = {
  label: string;
  keys: string[];
};

const shortcutCategories: {
  id: 'essential' | 'tools' | 'view' | 'selection' | 'canvas';
  label: string;
  items: ShortcutEntry[];
}[] = [
  {
    id: 'essential',
    label: 'Essential',
    items: [
      { label: 'Pan workspace canvas', keys: ['Space', 'Drag'] },
      { label: 'Pan with mouse', keys: ['Middle-drag'] },
      { label: 'Show / hide UI sidebars', keys: ['Ctrl', '\\'] },
      { label: 'Close dialog or search', keys: ['Esc'] },
      { label: 'Switch inspector tabs', keys: ['←', '→'] },
      { label: 'First / last inspector tab', keys: ['Home', 'End'] },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      { label: 'Marquee select layers', keys: ['Drag canvas'] },
      { label: 'Clear marquee selection', keys: ['Click canvas'] },
      { label: 'Filter pages & layers', keys: ['Search icon'] },
      { label: 'Change page background', keys: ['Page swatch'] },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [
      { label: 'Switch light / dark theme', keys: ['Theme icon'] },
      { label: 'Show / hide UI sidebars', keys: ['Ctrl', '\\'] },
      { label: 'Close sidebar search', keys: ['Esc'] },
      { label: 'Close mobile sidebar', keys: ['Esc'] },
    ],
  },
  {
    id: 'selection',
    label: 'Selection',
    items: [
      { label: 'Marquee select layers', keys: ['Drag canvas'] },
      { label: 'Clear layer selection', keys: ['Click canvas'] },
      { label: 'Scroll & highlight layer', keys: ['Click layer'] },
      { label: 'Expand / collapse group', keys: ['Arrow icon'] },
      { label: 'Collapse all layer groups', keys: ['Collapse all'] },
    ],
  },
  {
    id: 'canvas',
    label: 'Canvas',
    items: [
      { label: 'Scroll canvas', keys: ['Wheel / Trackpad'] },
      { label: 'Pan in any direction', keys: ['Space', 'Drag'] },
      { label: 'Pan with middle button', keys: ['Middle-drag'] },
      { label: 'Scroll to portfolio section', keys: ['Click Page'] },
      { label: 'Reset home canvas view', keys: ['Portfolio title'] },
    ],
  },
];

const helpResourceTabs: { id: 'navigation' | 'why' | 'about'; label: string }[] = [
  { id: 'navigation', label: 'Portfolio navigation' },
  { id: 'why', label: 'Why this workspace?' },
  { id: 'about', label: 'About this portfolio' },
];

const allHelpTabs: HelpTabId[] = [
  ...shortcutCategories.map(({ id }) => id),
  ...helpResourceTabs.map(({ id }) => id),
];

function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(textarea);
  return copied;
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function HelpResourceContent({ topic }: { topic: 'navigation' | 'why' | 'about' }) {
  switch (topic) {
    case 'navigation':
      return (
        <div className="workspace-help-resource-card">
          <h4>Portfolio navigation</h4>
          <p>
            <strong>Pages</strong> in the left sidebar jump smoothly to each portfolio section
            (Identity, Main Introduction, Selected Work, Why UI/UX Design?, Experience, My
            Creative Toolkit, A Little About Me, and Get in Touch).
          </p>
          <p>
            <strong>Layers</strong> list the elements inside the active section so you can inspect
            or scroll directly to specific items, or filter pages and layers with the search tool.
          </p>
        </div>
      );
    case 'why':
      return (
        <div className="workspace-help-resource-card">
          <h4>Why this workspace?</h4>
          <p>
            Inspired by Figma, this workspace reflects how I approach design — breaking complex
            experiences into clear, structured, and intuitive pieces. The interface is a reflection
            of my interest in UI/UX design and the tools that shape my creative process.
          </p>
        </div>
      );
    case 'about':
      return (
        <div className="workspace-help-resource-card">
          <h4>About this portfolio</h4>
          <p>
            This portfolio workspace presents {site.name}&apos;s UI/UX design projects, internship
            experience, creative toolkit, and contact details in an interactive design-tool layout.
          </p>
        </div>
      );
  }
}

function WorkspaceHelpWidget({
  showRulers = false,
  onToggleRulers,
}: {
  showRulers?: boolean;
  onToggleRulers?: () => void;
}) {
  const overlayRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<HelpTabId>('essential');

  const closeOverlay = useCallback((restoreFocus = true) => {
    setOverlayOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    const closeAll = () => setOverlayOpen(false);
    window.addEventListener('workspace:close-help', closeAll);
    return () => window.removeEventListener('workspace:close-help', closeAll);
  }, []);

  useEffect(() => {
    if (!overlayOpen) return;

    const frameId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (overlayRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      closeOverlay(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      closeOverlay(true);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [overlayOpen, closeOverlay]);

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = allHelpTabs.indexOf(activeTab);
    let nextIndex = -1;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % allHelpTabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + allHelpTabs.length) % allHelpTabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = allHelpTabs.length - 1;

    if (nextIndex < 0) return;
    event.preventDefault();
    const nextTab = allHelpTabs[nextIndex];
    setActiveTab(nextTab);
    document.getElementById(`workspace-help-tab-${nextTab}`)?.focus();
  };

  const selectedCategory = shortcutCategories.find(({ id }) => id === activeTab);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`workspace-help-button${overlayOpen ? ' is-active' : ''}`}
        aria-label="Help and keyboard shortcuts"
        aria-haspopup="dialog"
        aria-expanded={overlayOpen}
        title="Help and keyboard shortcuts"
        onClick={() => setOverlayOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9.1 9a3 3 0 0 1 5.7 1c0 2-2.8 2.6-2.8 4.2" />
          <circle cx="12" cy="17.8" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      </button>

      {overlayOpen && (
        <section
          ref={overlayRef}
          className="workspace-help-overlay"
          role="dialog"
          aria-modal="false"
          aria-label="Help and keyboard shortcuts"
        >
          <header className="workspace-help-overlay-header">
            <div className="workspace-help-nav" role="tablist" aria-label="Help categories and resources">
              {shortcutCategories.map(({ id, label }) => (
                <button
                  key={id}
                  id={`workspace-help-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  className={`workspace-help-tab${activeTab === id ? ' is-selected' : ''}`}
                  tabIndex={activeTab === id ? 0 : -1}
                  onClick={() => setActiveTab(id)}
                  onKeyDown={handleTabKeyDown}
                >
                  {label}
                </button>
              ))}
              <span className="workspace-help-nav-divider" aria-hidden="true" />
              {helpResourceTabs.map(({ id, label }) => (
                <button
                  key={id}
                  id={`workspace-help-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  className={`workspace-help-tab${activeTab === id ? ' is-selected' : ''}`}
                  tabIndex={activeTab === id ? 0 : -1}
                  onClick={() => setActiveTab(id)}
                  onKeyDown={handleTabKeyDown}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              className="workspace-help-overlay-close"
              aria-label="Close help and keyboard shortcuts"
              onClick={() => closeOverlay(true)}
            >
              <CloseIcon />
            </button>
          </header>

          <div
            className="workspace-help-overlay-body"
            role="tabpanel"
            aria-labelledby={`workspace-help-tab-${activeTab}`}
          >
            {selectedCategory ? (
              <>
                {selectedCategory.id === 'view' && onToggleRulers && (
                  <div className="workspace-help-view-controls">
                    <div className="workspace-help-view-toggle-row">
                      <div className="workspace-help-view-toggle-copy">
                        <span className="workspace-help-view-toggle-title">Rulers</span>
                        <span className="workspace-help-view-toggle-desc">
                          Show horizontal and vertical rulers on the canvas
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={showRulers}
                        aria-label="Toggle canvas rulers"
                        className={`workspace-help-switch${showRulers ? ' is-checked' : ''}`}
                        onClick={onToggleRulers}
                      >
                        <span className="workspace-help-switch-thumb" />
                      </button>
                    </div>
                  </div>
                )}
                <ul className="workspace-help-shortcut-grid">
                  {selectedCategory.items.map((item) => (
                    <li key={`${selectedCategory.id}-${item.label}`} className="workspace-help-shortcut-item">
                      <span className="workspace-help-shortcut-label">{item.label}</span>
                      <span className="workspace-help-keycaps">
                        {item.keys.map((key) => (
                          <kbd key={key}>{key}</kbd>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <HelpResourceContent topic={activeTab as 'navigation' | 'why' | 'about'} />
            )}
          </div>
        </section>
      )}
    </>
  );
}

function InspectorSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="workspace-inspector-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function WorkspaceProperties({
  canvasBackground,
  onCanvasBackgroundChange,
  activeTab,
  onTabChange,
  showRulers,
  onToggleRulers,
  collapsed = false,
  onPresentPortfolio,
}: {
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  showRulers?: boolean;
  onToggleRulers?: () => void;
  collapsed?: boolean;
  onPresentPortfolio?: () => void;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [prototypeDevice, setPrototypeDevice] = useState<'none' | 'desktop'>('none');
  const [selectedLayer, setSelectedLayer] = useState<InspectedLayerInfo | null>(null);
  const [isTextEditing, setIsTextEditing] = useState(false);
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncSelectedLayer = (layerId: string | null) => {
      if (!layerId) {
        setSelectedLayer(null);
        return;
      }
      const canvas = document.querySelector<HTMLElement>('.workspace-canvas, .workspace-route-main');
      const target = canvas
        ? Array.from(canvas.querySelectorAll<HTMLElement>('[data-workspace-layer][id]')).find((el) => el.id === layerId)
        : null;
      setSelectedLayer(target ? inspectLayerElement(target) : null);
    };

    const initialTarget = document.querySelector<HTMLElement>('[data-workspace-layer][id].is-layer-target-selected');
    syncSelectedLayer(initialTarget?.id ?? null);

    const handleSelectionChange = (event: Event) => {
      const layerId = (event as CustomEvent<{ layerId: string | null }>).detail?.layerId ?? null;
      syncSelectedLayer(layerId);
    };

    const handleTextEditingChange = (event: Event) => {
      const editingId = (event as CustomEvent<{ layerId: string | null }>).detail?.layerId ?? null;
      setIsTextEditing(Boolean(editingId));
    };

    window.addEventListener('workspace:layer-selection-changed', handleSelectionChange);
    window.addEventListener('workspace:text-editing-changed', handleTextEditingChange);
    return () => {
      window.removeEventListener('workspace:layer-selection-changed', handleSelectionChange);
      window.removeEventListener('workspace:text-editing-changed', handleTextEditingChange);
    };
  }, []);

  const closeShareModal = useCallback(() => {
    setShareOpen(false);
    setCopied(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    window.requestAnimationFrame(() => {
      shareButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!shareOpen) return;

    window.dispatchEvent(new Event('workspace:close-help'));
    const frameId = window.requestAnimationFrame(() => {
      copyButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeShareModal();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shareOpen, closeShareModal]);

  useEffect(() => () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
  }, []);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : site.portfolioUrl;

  const handleCopyLink = async () => {
    const currentUrl = typeof window !== 'undefined' ? window.location.href : site.portfolioUrl;
    const success = await copyTextToClipboard(currentUrl);
    if (!success) return;
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    let nextTab: InspectorTab | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'End') {
      nextTab = 'prototype';
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'Home') {
      nextTab = 'design';
    }

    if (!nextTab) return;
    event.preventDefault();
    onTabChange(nextTab);
    document.getElementById(`inspector-${nextTab}-tab`)?.focus();
  };

  return (
    <aside
      aria-label="Design properties"
      className="workspace-inspector"
      aria-hidden={collapsed}
      inert={collapsed}
    >
      <div className="workspace-inspector-header-sticky">
        <div className="workspace-inspector-topbar">
          <div className="workspace-inspector-avatar-group" aria-label="Account">
            <span className="workspace-inspector-avatar" aria-hidden="true">H</span>
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="workspace-inspector-chevron">
              <path d="m3 4.5 3 3 3-3" />
            </svg>
          </div>

          <div className="workspace-inspector-top-actions">
            <button
              type="button"
              className="workspace-present-icon-button"
              aria-label="Present"
              title="Present"
              data-tooltip="Present"
              onClick={() => {
                if (onPresentPortfolio) {
                  onPresentPortfolio();
                  return;
                }
                window.open('#/present', '_blank', 'noopener,noreferrer');
              }}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 3.2 12.4 8 5 12.8V3.2Z" />
              </svg>
            </button>

            <button
              ref={shareButtonRef}
              type="button"
              className="workspace-share-button"
              aria-haspopup="dialog"
              aria-expanded={shareOpen}
              onClick={() => setShareOpen(true)}
            >
              Share
            </button>
          </div>
        </div>

        <div className="workspace-inspector-tabs">
          <div className="workspace-inspector-tablist" role="tablist" aria-label="Inspector tabs">
            <button
              id="inspector-design-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === 'design'}
              aria-controls="inspector-design-panel"
              className={activeTab === 'design' ? 'is-selected' : ''}
              tabIndex={activeTab === 'design' ? 0 : -1}
              onClick={() => onTabChange('design')}
              onKeyDown={handleTabKeyDown}
            >
              Design
            </button>
            <button
              id="inspector-prototype-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === 'prototype'}
              aria-controls="inspector-prototype-panel"
              className={activeTab === 'prototype' ? 'is-selected' : ''}
              tabIndex={activeTab === 'prototype' ? 0 : -1}
              onClick={() => onTabChange('prototype')}
              onKeyDown={handleTabKeyDown}
            >
              Prototype
            </button>
          </div>

          <button
            type="button"
            className="workspace-zoom-readout"
            title="Reset canvas view (100%)"
            onClick={() => window.dispatchEvent(new Event('workspace:reset-canvas'))}
          >
            <span>100%</span>
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m3 4.5 3 3 3-3" />
            </svg>
          </button>
        </div>
      </div>

      <div className="workspace-inspector-scroll">
        {activeTab === 'design' ? (
          <div
            id="inspector-design-panel"
            role="tabpanel"
            aria-labelledby="inspector-design-tab"
            className="workspace-inspector-content"
          >
            {!selectedLayer ? (
              <InspectorSection title="Page">
                <label className="workspace-color-row">
                  <input
                    type="color"
                    className="workspace-color-swatch"
                    aria-label="Page canvas color"
                    value={canvasBackground}
                    onChange={(event) => onCanvasBackgroundChange(event.currentTarget.value)}
                  />
                  <span className="workspace-color-value">{canvasBackground.toUpperCase()}</span>
                  <span className="workspace-color-opacity">100%</span>
                </label>
              </InspectorSection>
            ) : selectedLayer.kind === 'text' ? (
            <>
              <div className="workspace-inspector-selection-header">
                <span className="workspace-inspector-selection-name">{selectedLayer.label}</span>
                <span className="workspace-inspector-selection-badge">
                  {isTextEditing ? 'Editing text' : 'Text'}
                </span>
              </div>

              <InspectorSection title="Typography">
                <ul className="workspace-property-details">
                  <li><span>Font</span><span>{selectedLayer.fontFamily}</span></li>
                  <li><span>Size</span><span>{selectedLayer.fontSize}</span></li>
                  <li><span>Weight</span><span>{selectedLayer.fontWeight}</span></li>
                  <li><span>Line height</span><span>{selectedLayer.lineHeight}</span></li>
                  <li><span>Letter spacing</span><span>{selectedLayer.letterSpacing}</span></li>
                  <li><span>Align</span><span className="workspace-value-capitalize">{selectedLayer.textAlign}</span></li>
                </ul>
              </InspectorSection>

              <InspectorSection title="Fill">
                <div className="workspace-color-row workspace-color-row--readonly">
                  <span
                    className="workspace-color-swatch-readonly"
                    style={{ backgroundColor: selectedLayer.colorHex === 'Transparent' ? 'transparent' : selectedLayer.colorHex }}
                    aria-hidden="true"
                  />
                  <span className="workspace-color-value">{selectedLayer.colorHex}</span>
                  <span className="workspace-color-opacity">{selectedLayer.colorOpacity}%</span>
                </div>
              </InspectorSection>

              <InspectorSection title="Dimensions">
                <div className="workspace-dimension-grid">
                  <div className="workspace-dimension-field">
                    <span>W</span>
                    <span>{selectedLayer.width}px</span>
                  </div>
                  <div className="workspace-dimension-field">
                    <span>H</span>
                    <span>{selectedLayer.height}px</span>
                  </div>
                </div>
              </InspectorSection>

              <div className="workspace-inspector-section">
                <p className="workspace-export-note">Computed styles (read-only).</p>
              </div>
            </>
          ) : selectedLayer.kind === 'image' ? (
            <>
              <div className="workspace-inspector-selection-header">
                <span className="workspace-inspector-selection-name">{selectedLayer.label}</span>
                <span className="workspace-inspector-selection-badge">Image</span>
              </div>

              <InspectorSection title="Dimensions">
                <div className="workspace-dimension-grid">
                  <div className="workspace-dimension-field">
                    <span>W</span>
                    <span>{selectedLayer.width}px</span>
                  </div>
                  <div className="workspace-dimension-field">
                    <span>H</span>
                    <span>{selectedLayer.height}px</span>
                  </div>
                </div>
                <ul className="workspace-property-details workspace-property-details--spaced">
                  <li><span>Aspect ratio</span><span>{selectedLayer.aspectRatio}</span></li>
                  <li><span>Source size</span><span>{selectedLayer.naturalSize}</span></li>
                </ul>
              </InspectorSection>

              <InspectorSection title="Image">
                <ul className="workspace-property-details">
                  <li><span>Fit</span><span className="workspace-value-capitalize">{selectedLayer.objectFit}</span></li>
                  <li><span>Position</span><span>{selectedLayer.objectPosition}</span></li>
                </ul>
              </InspectorSection>

              <div className="workspace-inspector-section">
                <p className="workspace-export-note">Computed styles (read-only).</p>
              </div>
            </>
          ) : (
            <>
              <div className="workspace-inspector-selection-header">
                <span className="workspace-inspector-selection-name">{selectedLayer.label}</span>
                <span className="workspace-inspector-selection-badge">Frame</span>
              </div>

              <InspectorSection title="Dimensions">
                <div className="workspace-dimension-grid">
                  <div className="workspace-dimension-field">
                    <span>W</span>
                    <span>{selectedLayer.width}px</span>
                  </div>
                  <div className="workspace-dimension-field">
                    <span>H</span>
                    <span>{selectedLayer.height}px</span>
                  </div>
                </div>
              </InspectorSection>

              <InspectorSection title="Background">
                <div className="workspace-color-row workspace-color-row--readonly">
                  <span
                    className="workspace-color-swatch-readonly"
                    style={{
                      backgroundColor: selectedLayer.backgroundHex === 'Transparent'
                        ? 'transparent'
                        : selectedLayer.backgroundHex,
                    }}
                    aria-hidden="true"
                  />
                  <span className="workspace-color-value">{selectedLayer.backgroundHex}</span>
                  <span className="workspace-color-opacity">{selectedLayer.backgroundOpacity}%</span>
                </div>
              </InspectorSection>

              <InspectorSection title="Layout & Spacing">
                <ul className="workspace-property-details">
                  <li><span>Display</span><span className="workspace-value-capitalize">{selectedLayer.display}</span></li>
                  <li><span>Padding</span><span>{selectedLayer.padding}</span></li>
                  <li><span>Gap</span><span>{selectedLayer.gap}</span></li>
                </ul>
              </InspectorSection>

              <div className="workspace-inspector-section">
                <p className="workspace-export-note">Computed styles (read-only).</p>
              </div>
            </>
          )}
        </div>
        ) : (
          <div
            id="inspector-prototype-panel"
            role="tabpanel"
            aria-labelledby="inspector-prototype-tab"
            className="workspace-inspector-content"
          >
            <InspectorSection title="Prototype settings">
              <div className="workspace-proto-settings">
                <label className="workspace-proto-field">
                  <span className="workspace-proto-field-label">Device</span>
                  <select
                    aria-label="Prototype device frame"
                    className="workspace-proto-select"
                    value={prototypeDevice}
                    onChange={(event) =>
                      setPrototypeDevice(event.currentTarget.value as 'none' | 'desktop')
                    }
                  >
                    <option value="none">No device</option>
                    <option value="desktop">Desktop</option>
                  </select>
                </label>

                <div className="workspace-proto-field">
                  <span className="workspace-proto-field-label">Background</span>
                  <div className="workspace-proto-bg-row">
                    <label className="workspace-color-row workspace-proto-color-row">
                      <input
                        type="color"
                        className="workspace-color-swatch"
                        aria-label="Prototype background color"
                        value={canvasBackground}
                        onChange={(event) => onCanvasBackgroundChange(event.currentTarget.value)}
                      />
                      <span className="workspace-color-value">{canvasBackground.toUpperCase()}</span>
                    </label>
                    <div className="workspace-proto-presets" role="group" aria-label="Background presets">
                      <button
                        type="button"
                        aria-label="Light gray canvas #F5F5F5"
                        title="#F5F5F5"
                        className={`workspace-proto-preset${canvasBackground.toLowerCase() === '#f5f5f5' ? ' is-active' : ''}`}
                        style={{ backgroundColor: '#f5f5f5' }}
                        onClick={() => onCanvasBackgroundChange('#f5f5f5')}
                      />
                      <button
                        type="button"
                        aria-label="Dark background #0E0E11"
                        title="#0E0E11"
                        className={`workspace-proto-preset${canvasBackground.toLowerCase() === '#0e0e11' ? ' is-active' : ''}`}
                        style={{ backgroundColor: '#0e0e11' }}
                        onClick={() => onCanvasBackgroundChange('#0e0e11')}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </InspectorSection>
          </div>
        )}
      </div>

      <footer className="workspace-inspector-footer" aria-label="Contact and resume">
        <div className="workspace-inspector-footer-block">
          <h2>Contact</h2>
          <ul className="workspace-property-links workspace-footer-compact-links">
            {site.socials.map(({ id, label, href }) => (
              <li key={id}>
                <a
                  href={href}
                  {...(id === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  <span>{label}</span>
                  <span aria-hidden="true" className="workspace-link-arrow">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="workspace-inspector-footer-block">
          <h2>Resume</h2>
          {site.resumeUrl ? (
            <ul className="workspace-property-links workspace-footer-compact-links">
              <li>
                <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
                  <span>Open resume PDF</span>
                  <span aria-hidden="true" className="workspace-link-arrow">↗</span>
                </a>
              </li>
            </ul>
          ) : (
            <p className="workspace-export-note">Resume is not available.</p>
          )}
        </div>
      </footer>

      {shareOpen && (
        <div
          className="workspace-modal-backdrop"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) closeShareModal();
          }}
        >
          <div
            className="workspace-share-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="workspace-share-title"
          >
            <header className="workspace-share-modal-header">
              <h2 id="workspace-share-title">Share this portfolio</h2>
              <button
                type="button"
                className="workspace-dialog-close"
                aria-label="Close share dialog"
                onClick={closeShareModal}
              >
                <CloseIcon />
              </button>
            </header>

            <div className="workspace-share-modal-body">
              <p className="workspace-share-description">
                Anyone with this link can view your portfolio.
              </p>

              <div className="workspace-share-access-row">
                <span className="workspace-share-globe" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="8" cy="8" r="6" />
                    <path d="M2.4 8h11.2M8 2a9.5 9.5 0 0 1 2.4 6A9.5 9.5 0 0 1 8 14a9.5 9.5 0 0 1-2.4-6A9.5 9.5 0 0 1 8 2Z" />
                  </svg>
                </span>
                <div className="workspace-share-access-copy">
                  <span className="workspace-share-access-label">Anyone with the link</span>
                  <span className="workspace-share-access-status">Public — Can view</span>
                </div>
              </div>

              <div className="workspace-share-link-row">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Portfolio URL"
                  className="workspace-share-url-input"
                  onClick={(event) => event.currentTarget.select()}
                />
                <button
                  ref={copyButtonRef}
                  type="button"
                  className={`workspace-share-copy-button${copied ? ' is-copied' : ''}`}
                  onClick={handleCopyLink}
                >
                  {copied ? (
                    <>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m3.5 8.5 3 3 6-6.5" />
                      </svg>
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6.8 9.2a3 3 0 0 0 4.2 0l1.9-1.9a3 3 0 0 0-4.2-4.2l-1 1" />
                        <path d="M9.2 6.8a3 3 0 0 0-4.2 0L3.1 8.7a3 3 0 1 0 4.2 4.2l1-1" />
                      </svg>
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>
              <p className="workspace-share-feedback" role="status" aria-live="polite">
                {copied ? 'Portfolio link copied to clipboard.' : ''}
              </p>
            </div>
          </div>
        </div>
      )}

      <WorkspaceHelpWidget showRulers={showRulers} onToggleRulers={onToggleRulers} />
    </aside>
  );
}

export function WorkspaceTopbar({
  theme,
  onToggleTheme,
  onHomeClick,
}: {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onHomeClick?: () => void;
}) {
  return (
    <header className="workspace-topbar">
      <Link to="/" className="workspace-file-title" onClick={onHomeClick}>
        <span className="workspace-file-icon" aria-hidden="true">HR</span>
        <span className="workspace-file-name">Harshitha&apos;s portfolio</span>
      </Link>
      <button
        type="button"
        className="workspace-icon-button workspace-theme-toggle"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        onClick={onToggleTheme}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {theme === 'light' ? (
            <path d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </>
          )}
        </svg>
      </button>
    </header>
  );
}

function resetCanvasViewport(canvas: HTMLElement) {
  const artboard = canvas.querySelector<HTMLElement>('.workspace-artboard');
  if (!artboard) {
    canvas.scrollTo({ left: 0, top: 0, behavior: 'auto' });
    return;
  }

  const canvasRect = canvas.getBoundingClientRect();
  const artboardRect = artboard.getBoundingClientRect();
  const artboardCenter = artboardRect.left - canvasRect.left + canvas.scrollLeft + artboardRect.width / 2;
  const artboardTop = artboardRect.top - canvasRect.top + canvas.scrollTop;
  canvas.scrollTo({
    left: Math.max(0, artboardCenter - canvas.clientWidth / 2),
    top: Math.max(0, artboardTop - 56),
    behavior: 'auto',
  });
}

function scrollCanvasToSection(canvas: HTMLElement, sectionId: string) {
  const section = document.getElementById(sectionId);
  const artboard = canvas.querySelector<HTMLElement>('.workspace-artboard');
  if (!section || !artboard) {
    resetCanvasViewport(canvas);
    return;
  }

  const canvasRect = canvas.getBoundingClientRect();
  const artboardRect = artboard.getBoundingClientRect();
  const sectionRect = section.getBoundingClientRect();
  const hasRulers = Boolean(canvas.querySelector('.workspace-rulers'));
  const artboardCenter = artboardRect.left - canvasRect.left + canvas.scrollLeft + artboardRect.width / 2;
  const top = canvas.scrollTop + sectionRect.top - canvasRect.top - (hasRulers ? 24 : 0);
  canvas.scrollTo({
    left: Math.max(0, artboardCenter - canvas.clientWidth / 2),
    top: Math.max(0, top),
    behavior: 'auto',
  });
}

function isEditableTarget(target: EventTarget | null) {
  return target instanceof Element
    && Boolean(target.closest('input, textarea, select, [role="textbox"], [contenteditable="true"]'));
}

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element
    && Boolean(target.closest('button, a[href], [role="button"]'));
}

function isMarqueeStartTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (isEditableTarget(target) || isInteractiveTarget(target)) return false;
  if (target.closest('h1, h2, h3, h4, p, span, li, label, img, video, .workspace-collapsed-header')) return false;
  return true;
}

function getLayerAncestors(element: Element, artboard: Element): HTMLElement[] {
  const chain: HTMLElement[] = [];
  let current = element.closest<HTMLElement>('[data-workspace-layer][id]');
  while (current && artboard.contains(current)) {
    if (current.id !== 'portfolio-page-layers') {
      chain.unshift(current);
    }
    current = current.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]') ?? null;
  }
  return chain;
}

function resolveLayerForClick(
  targetEl: Element,
  artboard: Element,
  scopeLayerId: string | null,
): { layerId: string | null; nextScopeId: string | null } {
  const ancestors = getLayerAncestors(targetEl, artboard);
  if (ancestors.length === 0) return { layerId: null, nextScopeId: null };

  if (scopeLayerId) {
    const scopeIndex = ancestors.findIndex((el) => el.id === scopeLayerId);
    if (scopeIndex >= 0) {
      if (scopeIndex + 1 < ancestors.length) {
        return { layerId: ancestors[scopeIndex + 1].id, nextScopeId: scopeLayerId };
      }
      return { layerId: scopeLayerId, nextScopeId: scopeLayerId };
    }
  }

  return { layerId: ancestors[0].id, nextScopeId: null };
}

function WorkspaceRulers({
  scrollLeft,
  scrollTop,
}: {
  scrollLeft: number;
  scrollTop: number;
}) {
  const horizontalLabels = Array.from({ length: 40 }, (_, index) => {
    const coordinate = Math.ceil(scrollLeft / 100) * 100 + index * 100;
    return (
      <span
        key={coordinate}
        className="workspace-ruler-label"
        style={{ left: `${coordinate - scrollLeft}px` }}
      >
        {coordinate}
      </span>
    );
  });
  const verticalLabels = Array.from({ length: 40 }, (_, index) => {
    const coordinate = Math.ceil(scrollTop / 100) * 100 + index * 100;
    return (
      <span
        key={coordinate}
        className="workspace-ruler-label"
        style={{ top: `${coordinate - scrollTop - 24}px` }}
      >
        {coordinate}
      </span>
    );
  });

  return (
    <div className="workspace-rulers" aria-hidden="true">
      <div
        className="workspace-ruler workspace-ruler-top"
        style={{ backgroundPositionX: `${25 - (scrollLeft % 50)}px` }}
      >
        {horizontalLabels}
      </div>
      <div
        className="workspace-ruler workspace-ruler-side"
        style={{ backgroundPositionY: `${24 - (scrollTop % 50)}px` }}
      >
        {verticalLabels}
      </div>
    </div>
  );
}

export function WorkspaceShell({
  children,
  initialSectionId,
  routeKey,
  standaloneNavigation = false,
  sidebarCollapsed,
  onToggleSidebar,
  theme,
  onToggleTheme,
  canvasBackground,
  onCanvasBackgroundChange,
  inspectorTab,
  onInspectorTabChange,
  onPresentPortfolio,
}: {
  children: ReactNode;
  initialSectionId: string;
  routeKey?: string;
  standaloneNavigation?: boolean;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
  inspectorTab: InspectorTab;
  onInspectorTabChange: (tab: InspectorTab) => void;
  onPresentPortfolio?: () => void;
}) {
  const canvasRef = useRef<HTMLElement>(null);
  const previousCollapsedRef = useRef(sidebarCollapsed);
  const panStartRef = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
    scrollLeft: number;
    scrollTop: number;
    spaceInitiated: boolean;
  } | null>(null);
  const spaceHeldRef = useRef(false);
  const marqueeStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [isMarqueeSelecting, setIsMarqueeSelecting] = useState(false);
  const [marquee, setMarquee] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [selectedElementIds, setSelectedElementIds] = useState<Set<string>>(() => new Set());
  const [scrollPosition, setScrollPosition] = useState({ left: 0, top: 0 });
  const [showRulers, setShowRulers] = useState(false);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [scopeLayerId, setScopeLayerId] = useState<string | null>(null);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const toggleRulers = useCallback(() => {
    setShowRulers((visible) => !visible);
  }, []);

  const measureSelectedLayer = useCallback((layerId: string | null) => {
    const canvas = canvasRef.current;
    if (!canvas || !layerId) {
      setSelectionBox(null);
      return;
    }
    const target = Array.from(canvas.querySelectorAll<HTMLElement>('[data-workspace-layer][id]'))
      .find((element) => element.id === layerId);
    if (!target) {
      setSelectionBox(null);
      return;
    }
    const canvasRect = canvas.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    setSelectionBox({
      left: targetRect.left - canvasRect.left + canvas.scrollLeft - 2,
      top: targetRect.top - canvasRect.top + canvas.scrollTop - 2,
      width: targetRect.width + 4,
      height: targetRect.height + 4,
    });
  }, []);

  const handleCanvasScroll = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) setScrollPosition({ left: canvas.scrollLeft, top: canvas.scrollTop });
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button === 1 || (event.button === 0 && spaceHeldRef.current)) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      panStartRef.current = {
        pointerId: event.pointerId,
        clientX: event.clientX,
        clientY: event.clientY,
        scrollLeft: event.currentTarget.scrollLeft,
        scrollTop: event.currentTarget.scrollTop,
        spaceInitiated: event.button === 0,
      };
      setIsPanning(true);
      return;
    }

    if (event.button !== 0 || event.pointerType !== 'mouse' || !isMarqueeStartTarget(event.target)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    marqueeStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      currentX: event.clientX,
      currentY: event.clientY,
    };
    const canvasRect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - canvasRect.left + event.currentTarget.scrollLeft;
    const y = event.clientY - canvasRect.top + event.currentTarget.scrollTop;
    setMarquee({ left: x, top: y, width: 0, height: 0 });
    setIsMarqueeSelecting(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const panStart = panStartRef.current;
    if (panStart?.pointerId === event.pointerId) {
      event.preventDefault();
      event.currentTarget.scrollLeft = panStart.scrollLeft - (event.clientX - panStart.clientX);
      event.currentTarget.scrollTop = panStart.scrollTop - (event.clientY - panStart.clientY);
      return;
    }

    const marqueeStart = marqueeStartRef.current;
    if (!marqueeStart || marqueeStart.pointerId !== event.pointerId) return;
    event.preventDefault();
    marqueeStart.currentX = event.clientX;
    marqueeStart.currentY = event.clientY;
    const canvasRect = event.currentTarget.getBoundingClientRect();
    const currentX = event.clientX - canvasRect.left + event.currentTarget.scrollLeft;
    const currentY = event.clientY - canvasRect.top + event.currentTarget.scrollTop;
    const startX = marqueeStart.startX - canvasRect.left + event.currentTarget.scrollLeft;
    const startY = marqueeStart.startY - canvasRect.top + event.currentTarget.scrollTop;
    setMarquee({
      left: Math.min(startX, currentX),
      top: Math.min(startY, currentY),
      width: Math.abs(currentX - startX),
      height: Math.abs(currentY - startY),
    });
  };

  const handleCanvasClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (spaceHeldRef.current) return;
    if (isInteractiveTarget(event.target) || isEditableTarget(event.target)) {
      setEditingLayerId(null);
      return;
    }

    const artboard = canvasRef.current?.querySelector('.workspace-artboard');
    const targetEl = event.target instanceof Element ? event.target : null;
    if (!targetEl || !artboard?.contains(targetEl)) {
      setEditingLayerId(null);
      setScopeLayerId(null);
      return;
    }

    const { layerId, nextScopeId } = resolveLayerForClick(targetEl, artboard, scopeLayerId);
    if (!layerId) {
      setEditingLayerId(null);
      setScopeLayerId(null);
      return;
    }

    if (editingLayerId === layerId) return;
    setEditingLayerId(null);
    setScopeLayerId(nextScopeId);
    window.dispatchEvent(
      new CustomEvent('workspace:select-layer', {
        detail: { layerId, centerOnCanvas: false },
      }),
    );
  };

  const handleCanvasDoubleClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (spaceHeldRef.current) return;
    if (isInteractiveTarget(event.target) || isEditableTarget(event.target)) return;

    const artboard = canvasRef.current?.querySelector('.workspace-artboard');
    const targetEl = event.target instanceof Element ? event.target : null;
    if (!targetEl || !artboard?.contains(targetEl)) return;

    const ancestors = getLayerAncestors(targetEl, artboard);
    const { layerId } = resolveLayerForClick(targetEl, artboard, scopeLayerId);
    const currentEl = layerId ? ancestors.find((el) => el.id === layerId) : null;
    if (!currentEl) return;

    const hasChildLayers = Boolean(currentEl.querySelector('[data-workspace-layer][id]'));
    if (hasChildLayers) {
      setScopeLayerId(currentEl.id);
      window.getSelection()?.removeAllRanges();
      return;
    }

    if (classifyLayerElement(currentEl) === 'text') {
      window.dispatchEvent(
        new CustomEvent('workspace:select-layer', {
          detail: { layerId: currentEl.id, centerOnCanvas: false },
        }),
      );
      setEditingLayerId(currentEl.id);
    }
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>, commitSelection = true) => {
    if (panStartRef.current?.pointerId === event.pointerId) {
      panStartRef.current = null;
      setIsPanning(false);
      return;
    }

    const marqueeStart = marqueeStartRef.current;
    if (!marqueeStart || marqueeStart.pointerId !== event.pointerId) return;
    marqueeStartRef.current = null;
    setIsMarqueeSelecting(false);
    setMarquee(null);

    const currentX = event.clientX;
    const currentY = event.clientY;
    const left = Math.min(marqueeStart.startX, currentX);
    const right = Math.max(marqueeStart.startX, currentX);
    const top = Math.min(marqueeStart.startY, currentY);
    const bottom = Math.max(marqueeStart.startY, currentY);
    const moved = Math.hypot(currentX - marqueeStart.startX, currentY - marqueeStart.startY) >= 4;

    if (!commitSelection) return;
    if (!moved) {
      const artboard = canvasRef.current?.querySelector('.workspace-artboard');
      const targetEl = event.target instanceof Element ? event.target : null;
      const clickedLayer = targetEl && artboard?.contains(targetEl)
        ? targetEl.closest<HTMLElement>('[data-workspace-layer][id]')
        : null;
      setSelectedElementIds(new Set());
      if (!clickedLayer || clickedLayer.id === 'portfolio-page-layers') {
        setEditingLayerId(null);
        setScopeLayerId(null);
        window.dispatchEvent(new Event('workspace:clear-layer-selection'));
      }
      return;
    }

    const selected = new Set<string>();
    canvasRef.current
      ?.querySelectorAll<HTMLElement>('[data-workspace-layer][id]')
      .forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.left <= right && rect.right >= left && rect.top <= bottom && rect.bottom >= top) {
          selected.add(element.id);
        }
      });
    setSelectedElementIds(selected);
  };

  useLayoutEffect(() => {
    setSelectedElementIds(new Set());
    setActiveLayerId(null);
    setEditingLayerId(null);
    setScopeLayerId(null);
    window.dispatchEvent(new Event('workspace:clear-layer-selection'));

    const frameId = window.requestAnimationFrame(() => {
      if (canvasRef.current) {
        if (
          initialSectionId === 'top' ||
          initialSectionId === 'identity' ||
          initialSectionId === 'home-hero'
        ) {
          resetCanvasViewport(canvasRef.current);
        } else {
          scrollCanvasToSection(canvasRef.current, initialSectionId);
        }
        handleCanvasScroll();
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [handleCanvasScroll, initialSectionId, routeKey]);

  useEffect(() => {
    const selectableElements = canvasRef.current?.querySelectorAll<HTMLElement>('[data-workspace-layer][id]');
    selectableElements?.forEach((element) => {
      element.classList.toggle('is-marquee-selected', selectedElementIds.has(element.id));
    });
  }, [selectedElementIds]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || isEditableTarget(event.target)) return;
      spaceHeldRef.current = true;
      event.preventDefault();
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      spaceHeldRef.current = false;
      const panStart = panStartRef.current;
      if (!panStart?.spaceInitiated) return;
      panStartRef.current = null;
      setIsPanning(false);
      if (canvasRef.current?.hasPointerCapture(panStart.pointerId)) {
        canvasRef.current.releasePointerCapture(panStart.pointerId);
      }
    };
    const clearSpace = () => {
      spaceHeldRef.current = false;
      panStartRef.current = null;
      marqueeStartRef.current = null;
      setIsPanning(false);
      setIsMarqueeSelecting(false);
      setMarquee(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearSpace);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearSpace);
    };
  }, []);

  useEffect(() => {
    const initialTarget = canvasRef.current?.querySelector<HTMLElement>('[data-workspace-layer][id].is-layer-target-selected');
    if (initialTarget) setActiveLayerId(initialTarget.id);

    const handleLayerSelection = (event: Event) => {
      const detail = (event as CustomEvent<{ layerId: string | null; source?: 'sidebar' | 'canvas' | 'clear' }>).detail;
      const layerId = detail?.layerId ?? null;
      setActiveLayerId(layerId);
      setEditingLayerId((current) => (current && current === layerId ? current : null));
      if (!layerId || detail?.source === 'clear') {
        setScopeLayerId(null);
      } else if (detail?.source === 'sidebar') {
        const target = document.getElementById(layerId);
        const parentLayer = target?.parentElement?.closest<HTMLElement>('[data-workspace-layer][id]');
        setScopeLayerId(parentLayer && parentLayer.id !== 'portfolio-page-layers' ? parentLayer.id : null);
      }
    };
    window.addEventListener('workspace:layer-selection-changed', handleLayerSelection);
    return () => window.removeEventListener('workspace:layer-selection-changed', handleLayerSelection);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas?.querySelectorAll<HTMLElement>('.is-layer-text-editing').forEach((element) => {
      element.classList.remove('is-layer-text-editing');
    });
    if (editingLayerId && canvas) {
      const target = Array.from(canvas.querySelectorAll<HTMLElement>('[data-workspace-layer][id]'))
        .find((el) => el.id === editingLayerId);
      target?.classList.add('is-layer-text-editing');
    }
    window.dispatchEvent(
      new CustomEvent('workspace:text-editing-changed', {
        detail: { layerId: editingLayerId },
      }),
    );
  }, [editingLayerId]);

  useEffect(() => {
    if (!editingLayerId) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setEditingLayerId(null);
      window.getSelection()?.removeAllRanges();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [editingLayerId]);

  useLayoutEffect(() => {
    const frameId = window.requestAnimationFrame(() => measureSelectedLayer(activeLayerId));
    const canvas = canvasRef.current;
    const artboard = canvas?.querySelector<HTMLElement>('.workspace-artboard');
    const target = activeLayerId && canvas
      ? Array.from(canvas.querySelectorAll<HTMLElement>('[data-workspace-layer][id]')).find((el) => el.id === activeLayerId)
      : null;

    const handleReposition = () => measureSelectedLayer(activeLayerId);
    window.addEventListener('resize', handleReposition);

    let resizeObserver: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(handleReposition);
      if (canvas) resizeObserver.observe(canvas);
      if (artboard) resizeObserver.observe(artboard);
      if (target) resizeObserver.observe(target);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleReposition);
      resizeObserver?.disconnect();
    };
  }, [activeLayerId, measureSelectedLayer, sidebarCollapsed, showRulers]);

  useEffect(() => {
    const resetHomeView = () => {
      if (!canvasRef.current) return;
      resetCanvasViewport(canvasRef.current);
      handleCanvasScroll();
      setSelectedElementIds(new Set());
      setEditingLayerId(null);
      setScopeLayerId(null);
      window.dispatchEvent(new Event('workspace:clear-layer-selection'));
    };
    window.addEventListener('workspace:reset-canvas', resetHomeView);
    return () => window.removeEventListener('workspace:reset-canvas', resetHomeView);
  }, [handleCanvasScroll]);

  useEffect(() => {
    if (previousCollapsedRef.current === sidebarCollapsed) return;
    previousCollapsedRef.current = sidebarCollapsed;

    const timerId = window.setTimeout(() => {
      const canvas = canvasRef.current;
      const artboard = canvas?.querySelector<HTMLElement>('.workspace-artboard');
      if (!canvas || !artboard) return;
      const canvasRect = canvas.getBoundingClientRect();
      const artboardRect = artboard.getBoundingClientRect();
      const artboardCenter =
        artboardRect.left - canvasRect.left + canvas.scrollLeft + artboardRect.width / 2;
      const targetLeft = Math.max(0, artboardCenter - canvas.clientWidth / 2);
      canvas.scrollTo({
        left: targetLeft,
        top: canvas.scrollTop,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }, 190);

    return () => window.clearTimeout(timerId);
  }, [sidebarCollapsed]);

  const resetHomeView = () => {
    if (canvasRef.current) {
      resetCanvasViewport(canvasRef.current);
      setSelectedElementIds(new Set());
      setEditingLayerId(null);
      setScopeLayerId(null);
      window.dispatchEvent(new Event('workspace:clear-layer-selection'));
    }
  };

  return (
    <div className={`workspace-shell${sidebarCollapsed ? ' is-sidebar-collapsed' : ''}${showRulers ? ' has-rulers' : ''}`}>
      <WorkspaceTopbar theme={theme} onToggleTheme={onToggleTheme} onHomeClick={resetHomeView} />

      <WorkspaceSidebar
        collapsed={sidebarCollapsed}
        onToggle={onToggleSidebar}
        standaloneNavigation={standaloneNavigation}
      />
      <main
        ref={canvasRef}
        id="main"
        data-page-scroll
        tabIndex={-1}
        className={`workspace-canvas${isPanning ? ' is-panning' : ''}${isMarqueeSelecting ? ' is-marquee-selecting' : ''}`}
        onScroll={handleCanvasScroll}
        onClick={handleCanvasClick}
        onDoubleClick={handleCanvasDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={(event) => handlePointerEnd(event, false)}
        onLostPointerCapture={(event) => handlePointerEnd(event, false)}
        onAuxClick={(event) => {
          if (event.button === 1) event.preventDefault();
        }}
      >
        {sidebarCollapsed && <CollapsedWorkspaceHeader onToggle={onToggleSidebar} />}
        {showRulers && <WorkspaceRulers scrollLeft={scrollPosition.left} scrollTop={scrollPosition.top} />}
        {selectionBox && (
          <div
            aria-hidden="true"
            className={`workspace-selection-overlay${editingLayerId ? ' is-text-editing' : ''}`}
            style={{
              left: selectionBox.left,
              top: selectionBox.top,
              width: selectionBox.width,
              height: selectionBox.height,
            }}
          >
            <span className="workspace-selection-handle workspace-selection-handle--nw" />
            <span className="workspace-selection-handle workspace-selection-handle--ne" />
            <span className="workspace-selection-handle workspace-selection-handle--sw" />
            <span className="workspace-selection-handle workspace-selection-handle--se" />
          </div>
        )}
        {marquee && (
          <div
            aria-hidden="true"
            className="workspace-marquee"
            style={{
              left: marquee.left,
              top: marquee.top,
              width: marquee.width,
              height: marquee.height,
            }}
          />
        )}
        <div className="workspace-canvas-inner">
          <div className="workspace-artboard">
            <div className="workspace-artboard-label"><span /> Portfolio canvas / 760px max</div>
            {children}
          </div>
        </div>
      </main>
      <WorkspaceProperties
        canvasBackground={canvasBackground}
        onCanvasBackgroundChange={onCanvasBackgroundChange}
        activeTab={inspectorTab}
        onTabChange={onInspectorTabChange}
        showRulers={showRulers}
        onToggleRulers={toggleRulers}
        collapsed={sidebarCollapsed}
        onPresentPortfolio={onPresentPortfolio}
      />
    </div>
  );
}
