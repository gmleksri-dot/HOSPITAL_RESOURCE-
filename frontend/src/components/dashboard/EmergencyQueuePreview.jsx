import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { EMERGENCY_QUEUE } from '../../data/dashboardData.js';

function EmergencyQueuePreview({ items = EMERGENCY_QUEUE }) {
  return (
    <SectionCard
      title="Emergency queue preview"
      subtitle="Sorted by priority, then arrival time"
      action={
        <Link to="/emergency" className="section-link">
          <span>Open ED</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Queue is clear"
          description="No fictional emergency cases are waiting in this preview."
        />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Patient ID</th>
                <th scope="col">Priority</th>
                <th scope="col">Arrival</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((patient) => (
                <tr key={patient.id}>
                  <td className="data-table__id">{patient.id}</td>
                  <td>
                    <StatusBadge label={patient.priority} />
                  </td>
                  <td className="tabular-nums">{patient.arrival}</td>
                  <td>
                    <StatusBadge label={patient.status} />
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

export default EmergencyQueuePreview;
