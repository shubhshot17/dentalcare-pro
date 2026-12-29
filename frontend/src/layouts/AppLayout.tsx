import { ArrowUpRight } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import Brand from '../components/Brand';
import AnimatedOutlet from '../components/layout/AnimatedOutlet';

function AppLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-content">
          <Brand />
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/doctors">Doctors</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <Link className="button button--nav" to="/appointments">
            Appointments <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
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
