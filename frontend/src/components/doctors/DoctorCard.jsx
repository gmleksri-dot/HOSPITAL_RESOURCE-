import { Eye, Pencil } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import { getDoctorInitials } from '../../data/doctorData.js';

function DoctorCard({ doctor, onView, onEdit }) {
  return (
    <article className="doctor-card">
      <div className="doctor-card__head">
        <div className="doctor-avatar" aria-hidden="true">
          {getDoctorInitials(doctor.name)}
        </div>
        <div className="doctor-card__identity">
          <h3 className="doctor-card__name">{doctor.name}</h3>
          <span className="doctor-card__id">{doctor.id}</span>
        </div>
      </div>

      <p className="doctor-card__spec">{doctor.specialization}</p>

      <div className="doctor-card__meta">
        <div className="doctor-card__meta-row">
          <span>Department</span>
          <span className="doctor-card__meta-val">{doctor.department}</span>
        </div>
        <div className="doctor-card__meta-row">
          <span>Duty shift</span>
          <span className="doctor-card__meta-val">{doctor.shift}</span>
        </div>
        <div className="doctor-card__meta-row">
          <span>Assignment</span>
          <span className="doctor-card__meta-val">
            {doctor.currentAssignment || 'Unassigned'}
          </span>
        </div>
      </div>

      <div className="doctor-card__footer">
        <StatusBadge label={doctor.status} />
        <div className="table-actions">
          <button
            type="button"
            className="btn-icon-action"
            onClick={() => onView(doctor)}
            aria-label={`View profile for ${doctor.name}`}
            title="View profile"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn-icon-action"
            onClick={() => onEdit(doctor)}
            aria-label={`Edit profile for ${doctor.name}`}
            title="Edit profile"
          >
            <Pencil size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default DoctorCard;
