import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  DOCTOR_DEPARTMENTS,
  DOCTOR_SHIFTS,
  DOCTOR_STATUSES,
} from '../../data/doctorData.js';

function buildInitial(doctor) {
  if (doctor) {
    return {
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      department: doctor.department || DOCTOR_DEPARTMENTS[0],
      shift: doctor.shift || DOCTOR_SHIFTS[0],
      status: doctor.status || DOCTOR_STATUSES[0],
      currentAssignment: doctor.currentAssignment || '',
    };
  }
  return {
    name: '',
    specialization: '',
    department: DOCTOR_DEPARTMENTS[0],
    shift: DOCTOR_SHIFTS[0],
    status: DOCTOR_STATUSES[0],
    currentAssignment: '',
  };
}

function DoctorForm({ open, initialDoctor = null, error = '', onSubmit, onClose }) {
  const [form, setForm] = useState(() => buildInitial(initialDoctor));
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(initialDoctor);

  useEffect(() => {
    if (open) {
      setForm(buildInitial(initialDoctor));
      setErrors({});
    }
  }, [open, initialDoctor]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      nextErrors.name = 'Enter a full name.';
    }
    if (!form.specialization.trim()) {
      nextErrors.specialization = 'Enter a specialization.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSubmit(form);
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-form-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="doctor-form-title" className="drawer-header__title">
              {isEditing ? `Edit ${initialDoctor.id}` : 'Add Doctor'}
            </h3>
            <p className="drawer-header__subtitle">
              Fictional staff profile stored locally for demo scheduling.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close doctor form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="doctor-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="doc-name" className="form-label">
                Full name
              </label>
              <input
                id="doc-name"
                type="text"
                className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                value={form.name}
                onChange={handleChange('name')}
                placeholder="e.g. Dr. Maya Verma"
                autoFocus
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="doc-spec" className="form-label">
                Specialization
              </label>
              <input
                id="doc-spec"
                type="text"
                className={`form-input ${errors.specialization ? 'form-input--error' : ''}`}
                value={form.specialization}
                onChange={handleChange('specialization')}
                placeholder="e.g. Emergency Medicine"
              />
              {errors.specialization && (
                <span className="form-error">{errors.specialization}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="doc-dept" className="form-label">
                Department
              </label>
              <select
                id="doc-dept"
                className="form-select"
                value={form.department}
                onChange={handleChange('department')}
              >
                {DOCTOR_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-shift" className="form-label">
                Duty shift
              </label>
              <select
                id="doc-shift"
                className="form-select"
                value={form.shift}
                onChange={handleChange('shift')}
              >
                {DOCTOR_SHIFTS.map((shift) => (
                  <option key={shift} value={shift}>
                    {shift}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-status" className="form-label">
                Availability
              </label>
              <select
                id="doc-status"
                className="form-select"
                value={form.status}
                onChange={handleChange('status')}
              >
                {DOCTOR_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-assignment" className="form-label">
                Current assignment
              </label>
              <input
                id="doc-assignment"
                type="text"
                className="form-input"
                value={form.currentAssignment}
                onChange={handleChange('currentAssignment')}
                placeholder="e.g. Theatre 1"
              />
            </div>

            {error && (
              <div className="form-field form-field--full">
                <span className="form-error" role="alert">
                  {error}
                </span>
              </div>
            )}
          </div>
        </form>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="doctor-form" className="btn-primary">
            {isEditing ? 'Save changes' : 'Add doctor'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DoctorForm;
