import { Boxes, CheckCircle2, Layers, Wrench } from 'lucide-react';
import StatCard from '../common/StatCard.jsx';

function EquipmentStats({ stats }) {
  return (
    <div className="stats-grid" role="region" aria-label="Equipment inventory statistics">
      <StatCard
        label="Equipment types"
        value={String(stats.totalItems)}
        detail={`${stats.lowStockCount} low-availability item(s)`}
        accent="primary"
        icon={Layers}
      />
      <StatCard
        label="Total units"
        value={String(stats.totalUnits)}
        detail="Tracked in demo inventory"
        accent="info"
        icon={Boxes}
      />
      <StatCard
        label="Available units"
        value={String(stats.availableUnits)}
        detail="Unreserved & operational"
        accent="secondary"
        icon={CheckCircle2}
      />
      <StatCard
        label="In maintenance"
        value={String(stats.maintenanceUnits)}
        detail="Offline for demo service"
        accent="danger"
        icon={Wrench}
      />
    </div>
  );
}

export default EquipmentStats;
