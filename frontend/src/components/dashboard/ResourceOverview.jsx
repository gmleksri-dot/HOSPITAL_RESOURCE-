import { Activity, BedDouble, HeartPulse, Users } from 'lucide-react';
import StatCard from '../common/StatCard.jsx';
import { DASHBOARD_STATS } from '../../data/dashboardData.js';
import { patientRepository } from '../../data/patientData.js';
import { emergencyRepository } from '../../data/emergencyData.js';
import { bedRepository } from '../../data/bedData.js';
import { theatreRepository } from '../../data/theatreData.js';

const ICON_MAP = {
  patients: Users,
  emergency: HeartPulse,
  beds: BedDouble,
  theatres: Activity,
};

function ResourceOverview({ stats = DASHBOARD_STATS }) {
  const patientStats = patientRepository.getStats();
  const emergencyStats = emergencyRepository.getStats();
  const bedStats = bedRepository.getStats();
  const theatreStats = theatreRepository.getStats();

  const resolvedStats = stats.map((item) => {
    if (item.id === 'patients') {
      return {
        ...item,
        value: String(patientStats.total),
        detail: `${patientStats.admitted} admitted · ${patientStats.registered} registered`,
      };
    }
    if (item.id === 'emergency') {
      return {
        ...item,
        value: String(emergencyStats.waiting),
        detail: `${emergencyStats.criticalWaiting} critical · ${emergencyStats.urgentWaiting} urgent · ${emergencyStats.normalWaiting} normal`,
      };
    }
    if (item.id === 'beds') {
      return {
        ...item,
        value: `${bedStats.available} of ${bedStats.total}`,
        detail: `${bedStats.occupancyRate}% occupied · ${bedStats.maintenance} in maintenance`,
      };
    }
    if (item.id === 'theatres') {
      return {
        ...item,
        value: `${theatreStats.available} of ${theatreStats.total}`,
        detail: `${theatreStats.inSurgery} in surgery · ${theatreStats.cleaning} cleaning · ${theatreStats.maintenance} maintenance`,
      };
    }
    return item;
  });

  return (
    <div className="stats-grid" role="region" aria-label="Hospital summary metrics">
      {resolvedStats.map((item) => (
        <StatCard
          key={item.id}
          label={item.label}
          value={item.value}
          detail={item.detail}
          accent={item.accent}
          icon={ICON_MAP[item.iconKey]}
        />
      ))}
    </div>
  );
}

export default ResourceOverview;
