import { AlertTriangle } from 'lucide-react';

function ScheduleConflictAlert({ conflicts = [] }) {
  if (conflicts.length === 0) return null;

  const hasDanger = conflicts.some((c) => c.severity === 'danger');

  return (
    <div
      className={`conflict-alert ${hasDanger ? '' : 'conflict-alert--warning'}`}
      role="alert"
    >
      <div className="conflict-alert__head">
        <AlertTriangle size={15} aria-hidden="true" />
        <span>
          {hasDanger
            ? 'Booking blocked — resolve scheduling conflict(s)'
            : 'Resource warning — review equipment availability'}
        </span>
      </div>
      <ul className="conflict-alert__list">
        {conflicts.map((conflict, idx) => (
          <li key={`${conflict.type}-${idx}`}>{conflict.message}</li>
        ))}
      </ul>
    </div>
  );
}

export default ScheduleConflictAlert;
