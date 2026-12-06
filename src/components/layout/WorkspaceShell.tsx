import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../../content/site';
import { CollapsedWorkspaceHeader, WorkspaceSidebar } from './WorkspaceSidebar';

export function WorkspaceProperties({
  canvasBackground,
  onCanvasBackgroundChange,
}: {
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
}) {
  const contactLinks = site.socials;

  return (
    <aside aria-label="Design properties" className="workspace-inspector">
      <div className="workspace-inspector-tabs" aria-label="Inspector tabs">
        <span className="is-selected">Design</span>
        <span>Prototype</span>
      </div>

      <section className="workspace-inspector-section">
        <h2>Page</h2>
        <div className="workspace-color-row">
          <input
            type="color"
            className="workspace-color-swatch"
            aria-label="Page canvas color"
            value={canvasBackground}
            onChange={(event) => onCanvasBackgroundChange(event.currentTarget.value)}
          />
          <span>{canvasBackground.toUpperCase()}</span>
          <span className="workspace-color-opacity">100%</span>
        </div>
      </section>

      <section className="workspace-inspector-section">
        <h2>Contact</h2>
        <ul className="workspace-property-links">
          {contactLinks.map(({ id, label, href }) => (
            <li key={id}>
              <a href={href} {...(id === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                <span>{label}</span>
                <span aria-hidden="true" className="workspace-link-arrow">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="workspace-inspector-section">
        <h2>Links</h2>
        <ul className="workspace-property-links">
          <li><Link to="/"><span>Portfolio</span><span aria-hidden="true" className="workspace-link-arrow">↗</span></Link></li>
          <li>
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
              <span>Resume</span><span aria-hidden="true" className="workspace-link-arrow">↗</span>
            </a>
          </li>
        </ul>
      </section>

      <section className="workspace-inspector-section">
        <h2>Export</h2>
        <p className="workspace-export-note">No export preset selected</p>
      </section>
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
        <span>Harshitha's portfolio</span>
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
}: {
  children: ReactNode;
  initialSectionId: string;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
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
      />
    </div>
  );
}
