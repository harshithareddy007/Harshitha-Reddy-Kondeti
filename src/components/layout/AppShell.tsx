import { useCallback, useEffect, useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { useRouteEffects } from '../../hooks/useRouteEffects';
import { SkipLink } from './SkipLink';
import { WorkspaceProperties, WorkspaceShell, WorkspaceTopbar, type InspectorTab } from './WorkspaceShell';
import { CollapsedWorkspaceHeader, WorkspaceSidebar } from './WorkspaceSidebar';
import { Home } from '../../pages/Home';

function initialCanvasSection(pathname: string, hash: string) {
  if (hash) return hash.slice(1);
  if (pathname === '/projects') return 'selected-work';
  if (pathname === '/experience') return 'experience';
  if (pathname === '/contact') return 'contact-page';
  return 'identity';
}

/**
 * The workspace shell keeps navigation in place while route content changes.
 */
export function AppShell({
  theme,
  onToggleTheme,
  canvasBackground,
  onCanvasBackgroundChange,
}: {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  canvasBackground: string;
  onCanvasBackgroundChange: (color: string) => void;
}) {
  const { pathname, hash } = useLocation();
  const outlet = useOutlet();
  const isCaseStudy = /^\/projects\/[^/]+$/.test(pathname);
  const isSharedCanvasRoute =
    pathname === '/' ||
    pathname === '/projects' ||
    pathname === '/experience' ||
    pathname === '/contact';
  const isExperience = pathname === '/experience';
  const isContact = pathname === '/contact';
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches,
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('design');
  const toggleSidebar = useCallback(() => setSidebarCollapsed((collapsed) => !collapsed), []);

  useEffect(() => {
    const mobileViewport = window.matchMedia('(max-width: 760px)');
    const collapseForMobile = (event: MediaQueryListEvent) => {
      if (event.matches) setSidebarCollapsed(true);
    };
    mobileViewport.addEventListener('change', collapseForMobile);
    return () => mobileViewport.removeEventListener('change', collapseForMobile);
  }, []);

  useEffect(() => {
    const handleToggleUiShortcut = (event: KeyboardEvent) => {
      if (event.code !== 'Backslash' && event.key !== '\\') return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          Boolean(
            target.closest('input, textarea, select, [role="textbox"], [contenteditable="true"]'),
          ))
      ) {
        return;
      }

      event.preventDefault();
      toggleSidebar();
    };

    window.addEventListener('keydown', handleToggleUiShortcut);
    return () => window.removeEventListener('keydown', handleToggleUiShortcut);
  }, [toggleSidebar]);
  useRouteEffects({ preserveCanvasScroll: isSharedCanvasRoute || isCaseStudy });

  if (isSharedCanvasRoute || isCaseStudy) {
    return (
      <>
        <SkipLink />
        <WorkspaceShell
          initialSectionId={isCaseStudy ? 'top' : initialCanvasSection(pathname, hash)}
          routeKey={pathname}
          standaloneNavigation={isCaseStudy}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={toggleSidebar}
          theme={theme}
          onToggleTheme={onToggleTheme}
          canvasBackground={canvasBackground}
          onCanvasBackgroundChange={onCanvasBackgroundChange}
          inspectorTab={inspectorTab}
          onInspectorTabChange={setInspectorTab}
        >
          {isCaseStudy ? outlet : <Home />}
        </WorkspaceShell>
      </>
    );
  }

  return (
    <>
      <SkipLink />
      <div className={`workspace-route-shell${sidebarCollapsed ? ' is-sidebar-collapsed' : ''}`}>
        <WorkspaceTopbar theme={theme} onToggleTheme={onToggleTheme} />
        <WorkspaceSidebar
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          standaloneNavigation={isCaseStudy}
        />
        <div className="workspace-route-main">
          {sidebarCollapsed && <CollapsedWorkspaceHeader onToggle={toggleSidebar} />}
          <div
            data-page-scroll
            className={`app-main-column min-w-0 lg:h-dvh lg:overflow-y-auto${isExperience ? ' experience-scroll-container' : ''}`}
          >
            <main id="main" tabIndex={-1} className="outline-none">
              <div
                key={pathname}
                className={`app-page-content animate-page-in${isExperience ? ' experience-page-padding' : ''}${isContact ? ' contact-page-padding' : ''}`}
              >
                {outlet}
              </div>
            </main>
          </div>
        </div>
        <WorkspaceProperties
          canvasBackground={canvasBackground}
          onCanvasBackgroundChange={onCanvasBackgroundChange}
          activeTab={inspectorTab}
          onTabChange={setInspectorTab}
        />
      </div>
    </>
  );
}
