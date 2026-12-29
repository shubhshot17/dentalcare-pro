import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Brand from '../components/Brand';
import AnimatedOutlet from '../components/layout/AnimatedOutlet';
import { gentleTransition } from '../animations/variants';

const navigationItems = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Doctors', to: '/doctors' },
  { label: 'Contact', to: '/contact' },
];

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return navigationItems.map(({ label, to, end }) => (
    <NavLink key={to} to={to} end={end} onClick={onNavigate}>
      {label}
    </NavLink>
  ));
}

function AppLayout() {
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const isMenuOpen = openMenuPath === location.pathname;

  useEffect(() => {
    let frame: number | undefined;

    const updateScrollState = () => {
      if (frame !== undefined) {
        return;
      }

      frame = window.requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 8);
        frame = undefined;
      });
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      if (frame !== undefined) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuPath(null);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  useEffect(() => {
    const desktopBreakpoint = window.matchMedia('(min-width: 901px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpenMenuPath(null);
      }
    };

    desktopBreakpoint.addEventListener('change', closeOnDesktop);
    return () => desktopBreakpoint.removeEventListener('change', closeOnDesktop);
  }, []);

  const closeMenu = () => setOpenMenuPath(null);

  return (
    <div className="app-shell">
      <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-content">
          <Brand />
          <nav className="main-nav" aria-label="Main navigation">
            <NavigationLinks />
          </nav>
          <div className="header-actions">
            <Link className="button button--nav" to="/appointments">
              Book Appointment <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <button
              ref={menuButtonRef}
              className="mobile-menu-toggle"
              type="button"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setOpenMenuPath(isMenuOpen ? null : location.pathname)}
            >
              {isMenuOpen
                ? <X size={21} strokeWidth={1.8} aria-hidden="true" />
                : <Menu size={21} strokeWidth={1.8} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {isMenuOpen && (
            <motion.div
              id="mobile-navigation"
              className="mobile-navigation"
              initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ ...gentleTransition, duration: 0.22 }}
            >
              <nav className="mobile-navigation-inner container" aria-label="Mobile navigation">
                <NavigationLinks onNavigate={closeMenu} />
                <Link className="button button--primary mobile-book-button" to="/appointments" onClick={closeMenu}>
                  Book Appointment <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="site-main">
        <AnimatedOutlet />
      </main>

      <footer className="site-footer container app-footer">
        <Brand />
        <nav aria-label="Preview tools">
          <Link to="/design-system">Design system</Link>
          <Link to="/animations">Motion study</Link>
          <Link to="/components">UI components</Link>
        </nav>
        <span className="footer-note">Care, considered.</span>
      </footer>
    </div>
  );
}

export default AppLayout;
