import { Activity, BarChart3, CheckCircle2, Clock } from 'lucide-react';
import StatCard from '../common/StatCard.jsx';

function TheatreStats({ stats }) {
  return (
    <div className="stats-grid" role="region" aria-label="Operation theatre statistics">
      <StatCard
        label="Total theatres"
        value={String(stats.total)}
        detail={`${stats.cleaning} cleaning · ${stats.maintenance} maintenance`}
        accent="primary"
        icon={Activity}
      />
      <StatCard
        label="Available"
        value={String(stats.available)}
        detail="Open for scheduling"
        accent="secondary"
        icon={CheckCircle2}
      />
      <StatCard
        label="Active / Booked"
        value={`${stats.inSurgery} / ${stats.booked}`}
        detail="In surgery vs booked slots"
        accent="info"
        icon={Clock}
      />
      <StatCard
        label="Utilization"
        value={`${stats.utilization}%`}
        detail="Based on active & booked suites"
        accent="danger"
        icon={BarChart3}
      />
    </div>
  );
}

export default TheatreStats;
