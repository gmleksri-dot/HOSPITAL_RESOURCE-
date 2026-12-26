import { useEffect } from 'react';
import { Pencil, X } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import { THEATRE_STATUSES } from '../../data/theatreData.js';

function TheatreDetailsDrawer({
  theatre,
  statusError,
  onUpdateStatus,
  onClose,
  onEdit,
}) {
  useEffect(() => {
    if (!theatre) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [theatre, onClose]);

  if (!theatre) return null;

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theatre-details-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="theatre-details-title" className="drawer-header__title">
              {theatre.name}
            </h3>
            <p className="drawer-header__subtitle">
              {theatre.id} · {theatre.type} suite
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close theatre details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="details-grid">
            <div className="detail-item">
              <div className="detail-item__label">Operational status</div>
              <div className="detail-item__value">
                <StatusBadge label={theatre.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Equipment flag (demo)</div>
              <div className="detail-item__value">
                <StatusBadge label={theatre.equipmentReady} />
              </div>
            </div>
            <div className="detail-item detail-item--full">
              <div className="detail-item__label">Assigned demo staff</div>
              <div className="detail-item__value">{theatre.assignedStaff}</div>
            </div>
            <div className="detail-item detail-item--full">
              <label htmlFor="drawer-ot-status" className="detail-item__label">
                Update operational status
              </label>
              <select
                id="drawer-ot-status"
                className="form-select"
                value={theatre.status}
                onChange={(e) => onUpdateStatus(theatre.id, e.target.value)}
              >
                {THEATRE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {statusError && (
                <p className="form-error" role="alert">
                  {statusError}
                </p>
              )}
            </div>
          </div>

          <div className="booking-timeline">
            <h4 className="detail-item__label">Upcoming demo bookings</h4>
            {theatre.bookings.length === 0 ? (
              <p className="booking-timeline__label">
                No upcoming demo bookings recorded for this suite.
              </p>
            ) : (
              theatre.bookings.map((booking) => (
                <div key={booking.id} className="booking-timeline__item">
                  <div className="booking-timeline__time">{booking.time}</div>
                  <div className="booking-timeline__title">{booking.id}</div>
                  <div className="booking-timeline__label">{booking.label}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onEdit(theatre)}
          >
            <Pencil size={15} aria-hidden="true" />
            <span>Edit theatre</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default TheatreDetailsDrawer;
