import { CalendarX, Pencil, Ban } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { formatShortTime, getDatePart } from '../../utils/schedulingUtils.js';

function SurgeryTable({ surgeries, onEdit, onCancel }) {
  if (surgeries.length === 0) {
    return (
      <EmptyState
        icon={CalendarX}
        title="No matching surgeries"
        description="Try adjusting your filters or create a new demo surgery booking."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Surgery ID</th>
            <th scope="col">Patient</th>
            <th scope="col">Procedure</th>
            <th scope="col">Surgeon</th>
            <th scope="col">Theatre</th>
            <th scope="col">Window</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {surgeries.map((s) => (
            <tr key={s.id}>
              <td className="data-table__id">{s.id}</td>
              <td>
                <div className="ed-patient-cell">
                  <span className="ed-patient-cell__name">{s.patientName}</span>
                  <span className="ed-patient-cell__id">{s.patientId}</span>
                </div>
              </td>
              <td>{s.surgeryType}</td>
              <td>{s.surgeon}</td>
              <td>{s.theatre}</td>
              <td className="tabular-nums">
                {getDatePart(s.startTime)} · {formatShortTime(s.startTime)}–
                {formatShortTime(s.endTime)}
              </td>
              <td>
                <StatusBadge label={s.status} />
              </td>
              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn-icon-action"
                    onClick={() => onEdit(s)}
                    aria-label={`Edit surgery ${s.id}`}
                    title="Edit booking"
                  >
                    <Pencil size={15} />
                  </button>
                  {s.status !== 'Cancelled' && (
                    <button
                      type="button"
                      className="btn-icon-action"
                      onClick={() => onCancel(s.id)}
                      aria-label={`Cancel surgery ${s.id}`}
                      title="Cancel booking"
                    >
                      <Ban size={15} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SurgeryTable;
