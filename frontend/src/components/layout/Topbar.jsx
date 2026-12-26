import { Bell, ChevronRight, Menu, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { getRouteMeta } from '../../data/navigation.js';

function Topbar({ onOpenMobile }) {
  const { pathname } = useLocation();
  const routeMeta = getRouteMeta(pathname);

  return (
    <header className="app-topbar">
      <div className="app-topbar__left">
        <button
          type="button"
          className="app-topbar__menu-btn"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
        >
          <Menu size={20} strokeWidth={2} />
        </button>

        <div className="app-topbar__heading">
          <nav className="app-topbar__breadcrumb" aria-label="Breadcrumb">
            <span>MediResource</span>
            <ChevronRight size={13} aria-hidden="true" />
            <span>{routeMeta.group}</span>
            <ChevronRight size={13} aria-hidden="true" />
            <span className="app-topbar__breadcrumb-current">
              {routeMeta.label}
            </span>
          </nav>
          <h1 className="app-topbar__title">{routeMeta.title}</h1>
        </div>
      </div>

      <div className="app-topbar__right">
        <div
          className="app-search"
          title="Search will be enabled in a future phase"
        >
          <Search size={16} className="app-search__icon" aria-hidden="true" />
          <input
            type="search"
            className="app-search__input"
            placeholder="Search (coming soon)"
            aria-label="Global search (disabled in demo phase)"
            disabled
          />
        </div>

        <button
          type="button"
          className="app-icon-btn"
          aria-label="Notifications (sample unread indicator, disabled in demo phase)"
          title="Notifications will be enabled in a future phase"
          disabled
        >
          <Bell size={18} strokeWidth={1.9} aria-hidden="true" />
          <span className="app-icon-btn__dot" aria-hidden="true" />
        </button>

        <div className="app-profile" aria-label="User profile">
          <div className="app-profile__avatar" aria-hidden="true">
            AD
          </div>
          <div className="app-profile__info">
            <span className="app-profile__name">Admin User</span>
            <span className="app-profile__role">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
