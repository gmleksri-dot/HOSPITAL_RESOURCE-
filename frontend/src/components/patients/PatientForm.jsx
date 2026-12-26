import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  PATIENT_DEPARTMENTS,
  PATIENT_GENDERS,
  PATIENT_STATUSES,
} from '../../data/patientData.js';

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function buildInitialState(initialPatient) {
  if (initialPatient) {
    return {
      fullName: initialPatient.fullName || '',
      age: String(initialPatient.age ?? ''),
      gender: initialPatient.gender || PATIENT_GENDERS[0],
      contactNumber: initialPatient.contactNumber || '',
      department: initialPatient.department || PATIENT_DEPARTMENTS[0],
      registrationDate: initialPatient.registrationDate || getTodayIso(),
      status: initialPatient.status || PATIENT_STATUSES[0],
    };
  }
  return {
    fullName: '',
    age: '',
    gender: PATIENT_GENDERS[0],
    contactNumber: '',
    department: PATIENT_DEPARTMENTS[0],
    registrationDate: getTodayIso(),
    status: PATIENT_STATUSES[0],
  };
}

function validate(form) {
  const errors = {};
  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter a full name (at least 2 characters).';
  }
  const ageNum = Number(form.age);
  if (form.age === '' || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
    errors.age = 'Enter a valid age between 0 and 120.';
  }
  if (!form.contactNumber.trim() || form.contactNumber.trim().length < 7) {
    errors.contactNumber = 'Enter a valid demo contact number.';
  }
  if (!form.registrationDate) {
    errors.registrationDate = 'Select a registration date.';
  }
  return errors;
}

function PatientForm({ open, initialPatient = null, onSubmit, onClose }) {
  const [form, setForm] = useState(() => buildInitialState(initialPatient));
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialPatient);

  useEffect(() => {
    if (open) {
      setForm(buildInitialState(initialPatient));
      setErrors({});
    }
  }, [open, initialPatient]);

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
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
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
      aria-labelledby="patient-form-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="patient-form-title" className="drawer-header__title">
              {isEditing ? `Edit Patient ${initialPatient.id}` : 'Register Patient'}
            </h3>
            <p className="drawer-header__subtitle">
              {isEditing
                ? 'Update fictional demo record stored locally.'
                : 'Patient ID will be generated automatically for this demo record.'}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close patient form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="patient-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="patient-fullName" className="form-label">
                Full name
              </label>
              <input
                id="patient-fullName"
                type="text"
                className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                value={form.fullName}
                onChange={handleChange('fullName')}
                placeholder="e.g. Elena Gomez"
                autoFocus
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="patient-age" className="form-label">
                Age
              </label>
              <input
                id="patient-age"
                type="number"
                min="0"
                max="120"
                className={`form-input ${errors.age ? 'form-input--error' : ''}`}
                value={form.age}
                onChange={handleChange('age')}
                placeholder="e.g. 38"
              />
              {errors.age && <span className="form-error">{errors.age}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="patient-gender" className="form-label">
                Gender
              </label>
              <select
                id="patient-gender"
                className="form-select"
                value={form.gender}
                onChange={handleChange('gender')}
              >
                {PATIENT_GENDERS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="patient-contact" className="form-label">
                Contact number
              </label>
              <input
                id="patient-contact"
                type="tel"
                className={`form-input ${errors.contactNumber ? 'form-input--error' : ''}`}
                value={form.contactNumber}
                onChange={handleChange('contactNumber')}
                placeholder="e.g. 555-0199"
              />
              {errors.contactNumber ? (
                <span className="form-error">{errors.contactNumber}</span>
              ) : (
                <span className="form-hint">Use fictional numbers only.</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="patient-department" className="form-label">
                Department
              </label>
              <select
                id="patient-department"
                className="form-select"
                value={form.department}
                onChange={handleChange('department')}
              >
                {PATIENT_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="patient-status" className="form-label">
                Status
              </label>
              <select
                id="patient-status"
                className="form-select"
                value={form.status}
                onChange={handleChange('status')}
              >
                {PATIENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="patient-regDate" className="form-label">
                Registration date
              </label>
              <input
                id="patient-regDate"
                type="date"
                className={`form-input ${errors.registrationDate ? 'form-input--error' : ''}`}
                value={form.registrationDate}
                onChange={handleChange('registrationDate')}
              />
              {errors.registrationDate && (
                <span className="form-error">{errors.registrationDate}</span>
              )}
            </div>
          </div>
        </form>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="patient-form" className="btn-primary">
            {isEditing ? 'Save changes' : 'Register patient'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PatientForm;
