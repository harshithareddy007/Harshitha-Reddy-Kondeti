import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../../content/site';
import { CollapsedWorkspaceHeader, WorkspaceSidebar } from './WorkspaceSidebar';

export type InspectorTab = 'design' | 'prototype';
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
      { label: 'Toggle left sidebar', keys: ['Panel icon'] },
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

function WorkspaceHelpWidget() {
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
}: {
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);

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

  const handleCopyLink = async () => {
    const success = await copyTextToClipboard(site.portfolioUrl);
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
    <aside aria-label="Design properties" className="workspace-inspector">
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

      {activeTab === 'design' ? (
        <div
          id="inspector-design-panel"
          role="tabpanel"
          aria-labelledby="inspector-design-tab"
          className="workspace-inspector-content"
        >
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

          <InspectorSection title="Contact">
            <ul className="workspace-property-links">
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
          </InspectorSection>

          <InspectorSection title="Resume">
            {site.resumeUrl ? (
              <ul className="workspace-property-links">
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
          </InspectorSection>
        </div>
      ) : (
        <div
          id="inspector-prototype-panel"
          role="tabpanel"
          aria-labelledby="inspector-prototype-tab"
          className="workspace-inspector-content"
        >
          <InspectorSection title="Navigation">
            <ul className="workspace-property-details">
              <li><span>Pages navigation</span><span>Scrolls to section</span></li>
              <li><span>Scroll motion</span><span>Smooth scrolling</span></li>
            </ul>
          </InspectorSection>

          <InspectorSection title="Interactions">
            <ul className="workspace-property-details">
              <li><span>Buttons</span><span>Hover &amp; press feedback</span></li>
              <li><span>Links</span><span>Hover &amp; active states</span></li>
              <li><span>Project cards</span><span>Hover scale &amp; arrow shift</span></li>
            </ul>
          </InspectorSection>

          <InspectorSection title="Scrolling">
            <ul className="workspace-property-details">
              <li><span>Canvas</span><span>Vertical scrolling</span></li>
              <li><span>Workspace pan</span><span>Middle-drag / Space + drag</span></li>
            </ul>
          </InspectorSection>

          <InspectorSection title="External Links">
            <ul className="workspace-property-details">
              <li><span>Case studies</span><span>Same tab</span></li>
              <li><span>Profile and resume links</span><span>New tab</span></li>
              <li><span>Email</span><span>Opens mail app</span></li>
            </ul>
          </InspectorSection>
        </div>
      )}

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
                  value={site.portfolioUrl}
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

      <WorkspaceHelpWidget />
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
    top: Math.max(0, artboardTop - 96),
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
  const artboardCenter = artboardRect.left - canvasRect.left + canvas.scrollLeft + artboardRect.width / 2;
  const top = canvas.scrollTop + sectionRect.top - canvasRect.top - 24;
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
  sidebarCollapsed,
  onToggleSidebar,
  theme,
  onToggleTheme,
  canvasBackground,
  onCanvasBackgroundChange,
  inspectorTab,
  onInspectorTabChange,
}: {
  children: ReactNode;
  initialSectionId: string;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
  inspectorTab: InspectorTab;
  onInspectorTabChange: (tab: InspectorTab) => void;
}) {
  const canvasRef = useRef<HTMLElement>(null);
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
      setSelectedElementIds(new Set());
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
    const frameId = window.requestAnimationFrame(() => {
      if (canvasRef.current) {
        if (initialSectionId === 'home-hero') resetCanvasViewport(canvasRef.current);
        else scrollCanvasToSection(canvasRef.current, initialSectionId);
        handleCanvasScroll();
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [handleCanvasScroll, initialSectionId]);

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
    const resetHomeView = () => {
      if (!canvasRef.current) return;
      resetCanvasViewport(canvasRef.current);
      handleCanvasScroll();
      setSelectedElementIds(new Set());
    };
    window.addEventListener('workspace:reset-canvas', resetHomeView);
    return () => window.removeEventListener('workspace:reset-canvas', resetHomeView);
  }, [handleCanvasScroll]);

  const resetHomeView = () => {
    if (canvasRef.current) {
      resetCanvasViewport(canvasRef.current);
      setSelectedElementIds(new Set());
    }
  };

  return (
    <div className={`workspace-shell${sidebarCollapsed ? ' is-sidebar-collapsed' : ''}`}>
      <WorkspaceTopbar theme={theme} onToggleTheme={onToggleTheme} onHomeClick={resetHomeView} />

      <WorkspaceSidebar collapsed={sidebarCollapsed} onToggle={onToggleSidebar} />
      <main
        ref={canvasRef}
        id="main"
        data-page-scroll
        tabIndex={-1}
        className={`workspace-canvas${isPanning ? ' is-panning' : ''}${isMarqueeSelecting ? ' is-marquee-selecting' : ''}`}
        onScroll={handleCanvasScroll}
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
        <WorkspaceRulers scrollLeft={scrollPosition.left} scrollTop={scrollPosition.top} />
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
      />
    </div>
  );
}
