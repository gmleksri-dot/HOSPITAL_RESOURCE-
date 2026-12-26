import { Activity, BedDouble, Clock, Wrench } from 'lucide-react';
import StatCard from '../common/StatCard.jsx';

function ResourceSummaryReport({
  bedSummary,
  edSummary,
  theatreSummary,
  equipmentSummary,
}) {
  return (
    <div className="stats-grid" role="region" aria-label="Resource analytics summary">
      <StatCard
        label="Bed occupancy"
        value={`${bedSummary.rate}%`}
        detail={`${bedSummary.occupied} of ${bedSummary.total} beds assigned`}
        accent="primary"
        icon={BedDouble}
      />
      <StatCard
        label="Avg. ED wait (qualifying)"
        value={
          edSummary.qualifyingCount > 0 ? `${edSummary.avgWaitMinutes}m` : 'N/A'
        }
        detail={`${edSummary.qualifyingCount} treated/admitted demo visit(s)`}
        accent="danger"
        icon={Clock}
      />
      <StatCard
        label="Theatre utilization"
        value={`${theatreSummary.rate}%`}
        detail={`${theatreSummary.totalBookedHours}h of ${theatreSummary.totalAvailableHours}h configured`}
        accent="info"
        icon={Activity}
      />
      <StatCard
        label="Equipment availability"
        value={`${equipmentSummary.rate}%`}
        detail={`${equipmentSummary.availableUnits} of ${equipmentSummary.totalUnits} units free`}
        accent="secondary"
        icon={Wrench}
      />
    </div>
  );
}

export default ResourceSummaryReport;
