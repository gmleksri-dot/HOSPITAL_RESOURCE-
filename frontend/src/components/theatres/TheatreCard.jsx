import { Eye, Pencil } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';

function TheatreCard({ theatre, onView, onEdit }) {
  const slug = theatre.status.toLowerCase().replace(/\s+/g, '-');

  return (
    <article className={`theatre-card theatre-card--${slug}`}>
      <div className="theatre-card__top">
        <span className="theatre-card__id">{theatre.id}</span>
        <StatusBadge label={theatre.status} />
      </div>

      <div>
        <h3 className="theatre-card__name">{theatre.name}</h3>
        <p className="theatre-card__type">{theatre.type} surgical suite</p>
      </div>

      <div className="theatre-card__meta">
        <div className="theatre-card__row">
          <span>Next surgery</span>
          <span className="theatre-card__val">{theatre.nextSurgery}</span>
        </div>
        <div className="theatre-card__row">
          <span>Assigned staff</span>
          <span className="theatre-card__val">{theatre.assignedStaff}</span>
        </div>
        <div className="theatre-card__row">
          <span>Equipment flag</span>
          <StatusBadge label={theatre.equipmentReady} />
        </div>
      </div>

      <div className="theatre-card__footer">
        <span className="theatre-card__type">
          {theatre.bookings.length} demo booking
          {theatre.bookings.length === 1 ? '' : 's'}
        </span>
        <div className="table-actions">
          <button
            type="button"
            className="btn-icon-action"
            onClick={() => onView(theatre)}
            aria-label={`View details for ${theatre.name}`}
            title="View details & bookings"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn-icon-action"
            onClick={() => onEdit(theatre)}
            aria-label={`Edit ${theatre.name}`}
            title="Edit theatre"
          >
            <Pencil size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default TheatreCard;
