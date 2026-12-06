import { useEffect, useState } from 'react';
import './SplashScreen.css';

type SplashScreenProps = {
  onComplete: () => void;
};

const minimumDisplayDuration = 3000;

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isApplicationReady, setIsApplicationReady] = useState(false);
  const [hasMinimumElapsed, setHasMinimumElapsed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    let active = true;
    const minimumDisplayTimer = window.setTimeout(() => {
      if (active) setHasMinimumElapsed(true);
    }, minimumDisplayDuration);

    void document.fonts.ready.then(() => {
      if (active) setIsApplicationReady(true);
    });

    return () => {
      active = false;
      window.clearTimeout(minimumDisplayTimer);
    };
  }, []);

  useEffect(() => {
    if (!isApplicationReady || !hasMinimumElapsed) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onComplete();
      return;
    }

    setIsExiting(true);
  }, [hasMinimumElapsed, isApplicationReady, onComplete]);

  return (
    <div
      className={`splash-screen${isExiting ? ' is-exiting' : ''}`}
      role="status"
      aria-label="Loading portfolio"
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && event.propertyName === 'opacity') {
          onComplete();
        }
      }}
      onTransitionCancel={(event) => {
        if (event.target === event.currentTarget && event.propertyName === 'opacity') {
          onComplete();
        }
      }}
    >
      <div className="splash-screen__content">
        <div className="splash-screen__identity">
          <h1 className="splash-screen__name">Harshitha.</h1>
          <p className="splash-screen__role">UI/UX DESIGNER</p>
        </div>
        <div className="splash-screen__track" aria-hidden="true">
          <span className="splash-screen__indicator" />
        </div>
        <p className="splash-screen__message">Loading portfolio...</p>
      </div>
    </div>
  );
}
