import { createElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiLogout, HiMoon, HiSearch, HiSun, HiUser } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import BrandLogo from './BrandLogo';
import './DashboardLayout.css';

const DashboardLayout = ({ activeTab, navigation, subtitle, onTabChange, children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const activeItem = navigation.find(item => item.key === activeTab);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <BrandLogo compact />
        </Link>

        <div className="dashboard-sidebar-label">Workspace</div>
        <nav className="dashboard-sidebar-nav" aria-label="Dashboard">
          {navigation.map(({ key, label, icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              className={`dashboard-nav-item${activeTab === key ? ' is-active' : ''}`}
              aria-current={activeTab === key ? 'page' : undefined}
            >
              {createElement(icon)}
              <span>{label}</span>
            </button>
          ))}
          <Link to="/services" className="dashboard-nav-item">
            <HiSearch />
            <span>Find Services</span>
          </Link>
        </nav>

        <div className="dashboard-sidebar-profile">
          <Link to="/profile" className="dashboard-profile-link">
            <span className="dashboard-avatar">{user?.name?.charAt(0)?.toUpperCase() || <HiUser />}</span>
            <span className="dashboard-profile-details">
              <strong>{user?.name || 'TaskBridge user'}</strong>
              <small>{user?.role === 'provider' ? 'Service provider' : 'Customer'}</small>
            </span>
          </Link>
          <button type="button" className="dashboard-logout" onClick={handleLogout} aria-label="Log out">
            <HiLogout />
          </button>
        </div>
      </aside>

      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <div>
            <h1>{activeItem?.label || 'Overview'}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="dashboard-topbar-actions">
            <Link to="/services" className="dashboard-find-link"><HiSearch /> Find a service</Link>
            <button
              type="button"
              className="dashboard-theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <HiSun /> : <HiMoon />}
            </button>
          </div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
};

export const DashboardMetricCard = ({ icon, label, value, note }) => (
  <article className="dashboard-metric-card">
    <div className="dashboard-metric-heading">
      <span>{label}</span>
      <span className="dashboard-metric-icon">{createElement(icon)}</span>
    </div>
    <strong className="dashboard-metric-value">{value}</strong>
    {note && <span className="dashboard-metric-note">{note}</span>}
  </article>
);

export default DashboardLayout;
