import { BedDouble, CheckCircle2, Clock, Wrench } from 'lucide-react';
import StatCard from '../common/StatCard.jsx';

function BedStats({ stats }) {
  return (
    <div className="stats-grid" role="region" aria-label="Bed occupancy statistics">
      <StatCard
        label="Occupancy rate"
        value={`${stats.occupancyRate}%`}
        detail={`${stats.occupied + stats.reserved} of ${stats.total} beds assigned`}
        accent="primary"
        icon={BedDouble}
      />
      <StatCard
        label="Available"
        value={String(stats.available)}
        detail="Ready for allocation"
        accent="secondary"
        icon={CheckCircle2}
      />
      <StatCard
        label="Occupied / Reserved"
        value={`${stats.occupied} / ${stats.reserved}`}
        detail="Active patient assignments"
        accent="danger"
        icon={Clock}
      />
      <StatCard
        label="Maintenance"
        value={String(stats.maintenance)}
        detail="Offline for service"
        accent="info"
        icon={Wrench}
      />
    </div>
  );
}

export default BedStats;
