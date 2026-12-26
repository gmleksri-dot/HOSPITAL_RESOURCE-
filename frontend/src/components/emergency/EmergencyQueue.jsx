import { Link } from 'react-router-dom';
import { BedDouble, HeartPulse } from 'lucide-react';
import PriorityBadge from './PriorityBadge.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import {
  EMERGENCY_STATUSES,
  formatWaitDuration,
} from '../../data/emergencyData.js';
import { doctorRepository } from '../../data/doctorData.js';

function EmergencyQueue({ visits, onAssignDoctor, onUpdateStatus }) {
  const doctorOptions = [
    'Unassigned',
    ...doctorRepository.getAll().map((d) => d.name),
  ];
  if (visits.length === 0) {
    return (
      <EmptyState
        icon={HeartPulse}
        title="No matching emergency visits"
        description="Adjust the priority or status filters, or register a new demo visit."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Visit ID</th>
            <th scope="col">Patient</th>
            <th scope="col">Priority</th>
            <th scope="col">Arrival</th>
            <th scope="col">Wait</th>
            <th scope="col">Assigned Doctor</th>
            <th scope="col">Status</th>
            <th scope="col">Bed</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((visit) => (
            <tr key={visit.id}>
              <td className="data-table__id">{visit.id}</td>
              <td>
                <div className="ed-patient-cell">
                  <span className="ed-patient-cell__name">
                    {visit.patientName}
                  </span>
                  <span className="ed-patient-cell__id">{visit.patientId}</span>
                </div>
              </td>
              <td>
                <PriorityBadge priority={visit.priority} />
              </td>
              <td className="tabular-nums">{visit.arrivalTime}</td>
              <td className="tabular-nums">
                {formatWaitDuration(visit.waitMinutes)}
              </td>
              <td>
                <select
                  className="ed-table-select"
                  value={visit.assignedDoctor}
                  onChange={(e) => onAssignDoctor(visit.id, e.target.value)}
                  aria-label={`Assign doctor for ${visit.id}`}
                >
                  {doctorOptions.map((doc) => (
                    <option key={doc} value={doc}>
                      {doc}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <select
                  className="ed-table-select"
                  value={visit.status}
                  onChange={(e) => onUpdateStatus(visit.id, e.target.value)}
                  aria-label={`Update status for ${visit.id}`}
                >
                  {EMERGENCY_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <Link
                  to="/beds"
                  className="section-link"
                  title="Go to Bed Management"
                >
                  <BedDouble size={14} aria-hidden="true" />
                  <span>Allocate</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EmergencyQueue;
