import { useEffect } from 'react';
import { Pencil, X } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import { getDoctorInitials } from '../../data/doctorData.js';

function DoctorDetailsDrawer({ doctor, onClose, onEdit }) {
  useEffect(() => {
    if (!doctor) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [doctor, onClose]);

  if (!doctor) return null;

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-details-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="doctor-card__head">
            <div className="doctor-avatar" aria-hidden="true">
              {getDoctorInitials(doctor.name)}
            </div>
            <div>
              <h3 id="doctor-details-title" className="drawer-header__title">
                {doctor.name}
              </h3>
              <p className="drawer-header__subtitle">
                {doctor.id} · {doctor.specialization}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close doctor details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="details-grid">
            <div className="detail-item">
              <div className="detail-item__label">Doctor ID</div>
              <div className="detail-item__value tabular-nums">{doctor.id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Availability</div>
              <div className="detail-item__value">
                <StatusBadge label={doctor.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Department</div>
              <div className="detail-item__value">{doctor.department}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Duty shift</div>
              <div className="detail-item__value">{doctor.shift}</div>
            </div>
            <div className="detail-item detail-item--full">
              <div className="detail-item__label">Current demo assignment</div>
              <div className="detail-item__value">
                {doctor.currentAssignment || 'Unassigned'}
              </div>
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onEdit(doctor)}
          >
            <Pencil size={15} aria-hidden="true" />
            <span>Edit profile</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default DoctorDetailsDrawer;
