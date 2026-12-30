import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Mail,
  MapPin,
  Menu,
  Phone,
  UsersRound,
  X,
} from 'lucide-react';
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

const footerNavigationItems = [
  { label: 'Home', to: '/' },
  { label: 'About our clinic', to: '/about' },
  { label: 'All services', to: '/services' },
  { label: 'Our care team', to: '/doctors' },
  { label: 'Contact', to: '/contact' },
  { label: 'Book an appointment', to: '/appointments' },
];

const footerServiceItems = [
  { label: 'General Dentistry', to: '/services/general-dentistry' },
  { label: 'Cosmetic Dentistry', to: '/services/cosmetic-dentistry' },
  { label: 'Dental Implants', to: '/services/dental-implants' },
  { label: 'Root Canal Treatment', to: '/services/root-canal-treatment' },
  { label: 'Orthodontics', to: '/services/orthodontics' },
  { label: 'Teeth Whitening', to: '/services/teeth-whitening' },
];

const footerSocialItems = [
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: Camera },
  { label: 'Facebook', href: 'https://www.facebook.com/', icon: UsersRound },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/', icon: BriefcaseBusiness },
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
              aria-controls={isMenuOpen ? 'mobile-navigation' : undefined}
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

      <footer className="app-footer">
        <div className="container app-footer-inner">
          <div className="app-footer-main">
            <section className="app-footer-brand" aria-label="About DentalCare Pro">
              <Brand />
              <p>
                Thoughtful dental care in a welcoming setting. Explore your
                options and take the next step when you feel ready.
              </p>
              <nav className="app-footer-socials" aria-label="Social media demo links">
                {footerSocialItems.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${label} — demo placeholder, no clinic profile linked`}
                    title={`${label} demo placeholder`}
                  >
                    <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                  </a>
                ))}
              </nav>
              <span className="app-footer-placeholder-note">
                Social destinations are placeholders.
              </span>
            </section>

            <nav className="app-footer-column" aria-label="Quick navigation">
              <h2>Explore</h2>
              <ul>
                {footerNavigationItems.map(({ label, to }) => (
                  <li key={to}><Link to={to}>{label}</Link></li>
                ))}
              </ul>
            </nav>

            <nav className="app-footer-column" aria-label="Dental services">
              <h2>Our services</h2>
              <ul>
                {footerServiceItems.map(({ label, to }) => (
                  <li key={to}><Link to={to}>{label}</Link></li>
                ))}
              </ul>
            </nav>

            <section className="app-footer-column app-footer-contact" aria-labelledby="footer-contact-title">
              <h2 id="footer-contact-title">Contact <span>demo details</span></h2>
              <p className="app-footer-demo-notice">
                Fictional demonstration information, not real clinic contact details.
              </p>
              <ul>
                <li>
                  <MapPin size={16} aria-hidden="true" />
                  <span>123 Example Avenue<br />Sample City, ST 00000</span>
                </li>
                <li>
                  <Phone size={15} aria-hidden="true" />
                  <a href="tel:+15550100140">+1 (555) 010-0140</a>
                </li>
                <li>
                  <Mail size={15} aria-hidden="true" />
                  <a href="mailto:hello@example.com">hello@example.com</a>
                </li>
              </ul>
            </section>

            <section className="app-footer-column app-footer-hours" aria-labelledby="footer-hours-title">
              <h2 id="footer-hours-title">Sample hours</h2>
              <p className="app-footer-demo-notice">Illustrative schedule only.</p>
              <dl>
                <div><dt>Mon–Fri</dt><dd>9:00 am – 5:00 pm</dd></div>
                <div><dt>Saturday</dt><dd>9:00 am – 1:00 pm</dd></div>
                <div><dt>Sunday</dt><dd>Closed</dd></div>
              </dl>
            </section>
          </div>

          <div className="app-footer-bottom">
            <p>© {new Date().getFullYear()} DentalCare Pro. All rights reserved.</p>
            <nav aria-label="Legal information">
              <Link to="/privacy-policy" aria-label="Privacy Policy — coming soon">
                Privacy Policy <span>Coming soon</span>
              </Link>
              <Link to="/terms-and-conditions" aria-label="Terms and Conditions — coming soon">
                Terms and Conditions <span>Coming soon</span>
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AppLayout;
