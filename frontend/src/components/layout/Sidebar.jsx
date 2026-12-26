import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, RotateCcw, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import { NAV_GROUPS } from '../../data/navigation.js';

const DEMO_STORAGE_KEYS = [
  'mediresource_patients_v1',
  'mediresource_emergency_v1',
  'mediresource_beds_v1',
  'mediresource_doctors_v1',
  'mediresource_theatres_v1',
  'mediresource_surgeries_v1',
  'mediresource_equipment_v1',
];

function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleResetDemoData = () => {
    DEMO_STORAGE_KEYS.forEach((key) => {
      window.localStorage.removeItem(key);
    });
    setConfirmResetOpen(false);
    window.location.reload();
  };
  return (
    <>
      <div
        className={`app-backdrop ${mobileOpen ? 'app-backdrop--visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`app-sidebar ${collapsed ? 'app-sidebar--collapsed' : ''} ${
          mobileOpen ? 'app-sidebar--mobile-open' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="app-sidebar__header">
          <NavLink
            to="/"
            className="app-sidebar__brand-link"
            onClick={onCloseMobile}
            aria-label="MediResource home"
          >
            <BrandLogo variant="dark" collapsed={collapsed && !mobileOpen} />
          </NavLink>

          {!collapsed && (
            <button
              type="button"
              className="app-sidebar__collapse-btn"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose size={16} strokeWidth={2} />
            </button>
          )}

          <button
            type="button"
            className="app-sidebar__close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        {collapsed && (
          <div className="app-sidebar__expand-row">
            <button
              type="button"
              className="app-sidebar__collapse-btn"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen size={16} strokeWidth={2} />
            </button>
          </div>
        )}

        <nav className="app-sidebar__nav" aria-label="Workspace sections">
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="app-nav-group">
              <span className="app-nav-group__label">{group.label}</span>
              <ul className="app-nav-list">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) =>
                          `app-nav-link ${isActive ? 'active' : ''}`
                        }
                        onClick={onCloseMobile}
                        title={collapsed ? item.label : undefined}
                      >
                        <Icon
                          size={18}
                          strokeWidth={1.9}
                          className="app-nav-link__icon"
                          aria-hidden="true"
                        />
                        {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="app-sidebar__footer">
          <div
            className="app-workspace-status"
            title={collapsed ? 'Demo workspace' : undefined}
          >
            <span className="app-workspace-status__dot" aria-hidden="true" />
            {(!collapsed || mobileOpen) && (
              <div className="app-workspace-status__text">
                <span className="app-workspace-status__title">
                  Demo workspace
                </span>
                <span className="app-workspace-status__sub">
                  Local fictional data
                </span>
              </div>
            )}
          </div>
          {(!collapsed || mobileOpen) && (
            <button
              type="button"
              className="app-reset-btn"
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Reset demo data</span>
            </button>
          )}
        </div>
      </aside>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset demo data?"
        description="This will restore all fictional patients, emergency visits, beds, doctors, theatres, surgeries, and equipment to their default demo records."
        confirmLabel="Reset workspace"
        onConfirm={handleResetDemoData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </>
  );
}

export default Sidebar;
