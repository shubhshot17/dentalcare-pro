import { NavLink, Link } from 'react-router-dom';
import Brand from '../components/Brand';
import AnimatedOutlet from '../components/layout/AnimatedOutlet';

function AdminLayout() {
  return (
    <div className="admin-shell">
      <header className="admin-header container">
        <Brand />
        <span className="admin-label">ADMIN PORTAL</span>
        <Link className="admin-return" to="/">Return to website</Link>
      </header>

      <div className="admin-workspace container">
        <aside className="admin-sidebar" aria-label="Administration navigation">
          <p>Workspace</p>
          <NavLink to="/admin/login">Sign in</NavLink>
          <NavLink to="/admin/dashboard">Dashboard</NavLink>
        </aside>
        <main className="admin-main">
          <AnimatedOutlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
