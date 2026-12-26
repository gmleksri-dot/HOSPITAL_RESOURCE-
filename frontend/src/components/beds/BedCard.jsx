import { BedDouble, LogOut, UserPlus, Wrench } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';

const BADGE_VARIANT_BY_STATUS = {
  Available: 'success',
  Occupied: 'danger',
  Reserved: 'warning',
  Maintenance: 'neutral',
};

function BedCard({ bed, onAllocate, onRelease, onToggleMaintenance }) {
  const statusSlug = bed.status.toLowerCase();

  return (
    <article className={`bed-card bed-card--${statusSlug}`}>
      <div className="bed-card__top">
        <div className="bed-card__icon" aria-hidden="true">
          <BedDouble size={20} strokeWidth={1.9} />
        </div>
        <StatusBadge
          label={bed.status}
          variant={BADGE_VARIANT_BY_STATUS[bed.status] || 'neutral'}
        />
      </div>

      <div>
        <h3 className="bed-card__number tabular-nums">{bed.bedNumber}</h3>
        <p className="bed-card__meta">
          {bed.department} · {bed.bedType}
        </p>
      </div>

      {bed.assignedPatientName && (
        <div className="bed-card__patient">
          <div className="bed-card__patient-name">{bed.assignedPatientName}</div>
          <div className="bed-card__patient-id">{bed.assignedPatientId}</div>
        </div>
      )}

      <div className="bed-card__actions">
        {bed.status === 'Available' && (
          <button
            type="button"
            className="bed-card__btn bed-card__btn--allocate"
            onClick={() => onAllocate(bed)}
          >
            <UserPlus size={13} aria-hidden="true" />
            <span>Allocate</span>
          </button>
        )}

        {(bed.status === 'Occupied' || bed.status === 'Reserved') && (
          <button
            type="button"
            className="bed-card__btn"
            onClick={() => onRelease(bed.id)}
          >
            <LogOut size={13} aria-hidden="true" />
            <span>Release</span>
          </button>
        )}

        <button
          type="button"
          className="bed-card__btn"
          onClick={() => onToggleMaintenance(bed.id)}
          aria-label={
            bed.status === 'Maintenance'
              ? `Restore bed ${bed.bedNumber} to available`
              : `Mark bed ${bed.bedNumber} under maintenance`
          }
          title={
            bed.status === 'Maintenance'
              ? 'Restore to available'
              : 'Mark under maintenance'
          }
        >
          <Wrench size={13} aria-hidden="true" />
          <span>{bed.status === 'Maintenance' ? 'Restore' : 'Service'}</span>
        </button>
      </div>
    </article>
  );
}

export default BedCard;
