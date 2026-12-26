import { Activity, Clock, HeartPulse, ShieldAlert } from 'lucide-react';
import StatCard from '../common/StatCard.jsx';

function EmergencyStats({ stats }) {
  return (
    <div className="stats-grid" role="region" aria-label="Emergency department statistics">
      <StatCard
        label="Total ED visits"
        value={String(stats.total)}
        detail="Tracked in demo queue"
        accent="primary"
        icon={HeartPulse}
      />
      <StatCard
        label="Waiting"
        value={String(stats.waiting)}
        detail={`${stats.criticalWaiting} critical · ${stats.urgentWaiting} urgent · ${stats.normalWaiting} normal`}
        accent="secondary"
        icon={Clock}
      />
      <StatCard
        label="Critical priority"
        value={String(stats.criticalTotal)}
        detail="Staff-assigned demo priority"
        accent="danger"
        icon={ShieldAlert}
      />
      <StatCard
        label="In treatment"
        value={String(stats.inTreatment)}
        detail="Assigned to active bay"
        accent="info"
        icon={Activity}
      />
    </div>
  );
}

export default EmergencyStats;
