import { useEffect } from 'react';
import { Pencil, X } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';

function PatientDetailsDrawer({ patient, onClose, onEdit }) {
  useEffect(() => {
    if (!patient) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [patient, onClose]);

  if (!patient) return null;

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-details-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="patient-details-title" className="drawer-header__title">
              {patient.fullName}
            </h3>
            <p className="drawer-header__subtitle">
              Demo record · {patient.id}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close patient details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="details-grid">
            <div className="detail-item">
              <div className="detail-item__label">Patient ID</div>
              <div className="detail-item__value tabular-nums">{patient.id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Status</div>
              <div className="detail-item__value">
                <StatusBadge label={patient.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Age</div>
              <div className="detail-item__value tabular-nums">
                {patient.age} years
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Gender</div>
              <div className="detail-item__value">{patient.gender}</div>
            </div>
            <div className="detail-item detail-item--full">
              <div className="detail-item__label">Contact number</div>
              <div className="detail-item__value tabular-nums">
                {patient.contactNumber}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Department</div>
              <div className="detail-item__value">{patient.department}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item__label">Registration date</div>
              <div className="detail-item__value tabular-nums">
                {patient.registrationDate}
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
            onClick={() => onEdit(patient)}
          >
            <Pencil size={15} aria-hidden="true" />
            <span>Edit record</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default PatientDetailsDrawer;
