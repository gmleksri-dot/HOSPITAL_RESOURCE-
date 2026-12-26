import { Hospital } from 'lucide-react';

function BrandLogo({ collapsed = false, variant = 'light' }) {
  return (
    <div
      className={`mr-logo mr-logo--${variant} ${collapsed ? 'mr-logo--collapsed' : ''}`}
    >
      <div className="mr-logo__mark" aria-hidden="true">
        <Hospital size={19} strokeWidth={2} />
      </div>
      {!collapsed && (
        <div className="mr-logo__text">
          <span className="mr-logo__name">
            Medi<span className="mr-logo__accent">Resource</span>
          </span>
          <span className="mr-logo__sub">Clinical Operations</span>
        </div>
      )}
    </div>
  );
}

export default BrandLogo;
