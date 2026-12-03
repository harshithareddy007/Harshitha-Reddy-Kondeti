import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { site } from '../../content/site';
import { cx } from '../../lib/cx';
import { CloseIcon } from '../icons';
import { ButtonLink } from '../ui/ButtonLink';
import { SocialLinks } from './SocialLinks';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Full-screen menu built on the native <dialog> element, which gives us focus
 * trapping, Esc to close and an inert page behind it without extra code.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The menu button disappears at md, so close the menu if the window grows past it.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const handle = () => query.matches && onClose();
    query.addEventListener('change', handle);
    return () => query.removeEventListener('change', handle);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
      onCancel={onClose}
      onClose={onClose}
      className="on-red fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none bg-red p-0 text-cream open:flex open:animate-menu-in open:flex-col"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-5 pt-[env(safe-area-inset-top)] sm:px-8">
        <span className="text-h3 font-semibold">{site.firstName}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid size-11 place-items-center rounded-control transition-colors duration-150 hover:bg-cream hover:text-red"
        >
          <CloseIcon className="size-6" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-12 overflow-y-auto px-5 pb-8 pt-8 sm:px-8">
        <nav aria-label="Menu">
          <ul className="flex flex-col gap-2">
            {[{ label: 'Home', to: '/' }, ...site.nav].map(({ label, to }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cx(
                      'inline-flex min-h-12 items-center text-h2 underline decoration-2 underline-offset-8 transition-colors',
                      isActive
                        ? 'font-semibold decoration-cream'
                        : 'font-medium decoration-transparent hover:decoration-cream/60',
                    )
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col items-start gap-6">
          {site.resumeUrl && (
            <ButtonLink variant="onRed" href={site.resumeUrl} targetBlank>
              Download resume
            </ButtonLink>
          )}
          <SocialLinks className="-ml-3" />
        </div>
      </div>
    </dialog>
  );
}
