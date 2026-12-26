import { AlertTriangle, Info, Wrench } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { RESOURCE_ALERTS } from '../../data/dashboardData.js';

const ALERT_ICON_MAP = {
  warning: AlertTriangle,
  danger: Wrench,
  info: Info,
};

function ResourceAlerts({ alerts = RESOURCE_ALERTS }) {
  return (
    <SectionCard
      title="Resource alerts"
      subtitle="Operational notifications — fictional demo data"
      className="dashboard-grid__full"
      action={
        <span className="demo-pill">
          <span className="demo-pill__dot" aria-hidden="true" />
          <span>Demo data</span>
        </span>
      }
    >
      {alerts.length === 0 ? (
        <EmptyState
          title="No active alerts"
          description="All simulated hospital resources are operating normally."
        />
      ) : (
        <ul className="alerts-list">
          {alerts.map((alert) => {
            const Icon = ALERT_ICON_MAP[alert.severity] || Info;
            return (
              <li
                key={alert.id}
                className={`alert-item alert-item--${alert.severity}`}
              >
                <div className="alert-item__icon" aria-hidden="true">
                  <Icon size={16} strokeWidth={2} />
                </div>
                <div className="alert-item__content">
                  <div className="alert-item__top">
                    <span className="alert-item__title">{alert.title}</span>
                    <span className="alert-item__time tabular-nums">
                      {alert.time}
                    </span>
                  </div>
                  <p className="alert-item__description">{alert.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

export default ResourceAlerts;
