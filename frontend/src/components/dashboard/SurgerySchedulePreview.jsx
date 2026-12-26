import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { surgeryRepository } from '../../data/surgeryData.js';
import { formatShortTime } from '../../utils/schedulingUtils.js';

function SurgerySchedulePreview() {
  const surgeries = surgeryRepository
    .getAll()
    .filter((s) => s.status !== 'Cancelled')
    .slice(0, 4)
    .map((s) => ({
      id: s.id,
      theatre: s.theatre.split('—')[0].trim(),
      scheduledTime: formatShortTime(s.startTime),
      status: s.status,
    }));
  return (
    <SectionCard
      title="Upcoming surgeries"
      subtitle="Next scheduled procedures across active suites"
      action={
        <Link to="/surgeries" className="section-link">
          <span>View schedule</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
    >
      {surgeries.length === 0 ? (
        <EmptyState
          title="No upcoming surgeries"
          description="No fictional procedures are scheduled in this window."
        />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Surgery ID</th>
                <th scope="col">Theatre</th>
                <th scope="col">Scheduled time</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {surgeries.map((surgery) => (
                <tr key={surgery.id}>
                  <td className="data-table__id">{surgery.id}</td>
                  <td>{surgery.theatre}</td>
                  <td className="tabular-nums">{surgery.scheduledTime}</td>
                  <td>
                    <StatusBadge label={surgery.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

export default SurgerySchedulePreview;
