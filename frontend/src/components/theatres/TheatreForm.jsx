import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  EQUIPMENT_FLAGS,
  THEATRE_STATUSES,
  THEATRE_TYPES,
} from '../../data/theatreData.js';
import { doctorRepository } from '../../data/doctorData.js';

function buildInitial(theatre) {
  if (theatre) {
    return {
      name: theatre.name || '',
      type: theatre.type || THEATRE_TYPES[0],
      status: theatre.status || THEATRE_STATUSES[0],
      equipmentReady: theatre.equipmentReady || EQUIPMENT_FLAGS[0],
      nextSurgery: theatre.nextSurgery || '',
      assignedStaff: theatre.assignedStaff || 'Unassigned',
    };
  }
  return {
    name: '',
    type: THEATRE_TYPES[0],
    status: 'Available',
    equipmentReady: 'Ready',
    nextSurgery: '',
    assignedStaff: 'Unassigned',
  };
}

function TheatreForm({ open, initialTheatre = null, error = '', onSubmit, onClose }) {
  const [form, setForm] = useState(() => buildInitial(initialTheatre));
  const [nameError, setNameError] = useState('');
  const isEditing = Boolean(initialTheatre);
  const staffOptions = [
    'Unassigned',
    ...doctorRepository.getAll().map((d) => d.name),
  ];

  useEffect(() => {
    if (open) {
      setForm(buildInitial(initialTheatre));
      setNameError('');
    }
  }, [open, initialTheatre]);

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
    if (field === 'name' && nameError) setNameError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setNameError('Enter a theatre name.');
      return;
    }
    onSubmit(form);
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theatre-form-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="theatre-form-title" className="drawer-header__title">
              {isEditing ? `Edit ${initialTheatre.id}` : 'Add Operation Theatre'}
            </h3>
            <p className="drawer-header__subtitle">
              Administrative demo record — no clinical readiness advice.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close theatre form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="theatre-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="ot-name" className="form-label">
                Theatre name
              </label>
              <input
                id="ot-name"
                type="text"
                className={`form-input ${nameError ? 'form-input--error' : ''}`}
                value={form.name}
                onChange={handleChange('name')}
                placeholder="e.g. Theatre 7 — Hybrid"
                autoFocus
              />
              {nameError && <span className="form-error">{nameError}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="ot-type" className="form-label">
                Theatre type
              </label>
              <select
                id="ot-type"
                className="form-select"
                value={form.type}
                onChange={handleChange('type')}
              >
                {THEATRE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ot-status" className="form-label">
                Current status
              </label>
              <select
                id="ot-status"
                className="form-select"
                value={form.status}
                onChange={handleChange('status')}
              >
                {THEATRE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ot-equip" className="form-label">
                Equipment flag (demo)
              </label>
              <select
                id="ot-equip"
                className="form-select"
                value={form.equipmentReady}
                onChange={handleChange('equipmentReady')}
              >
                {EQUIPMENT_FLAGS.map((flag) => (
                  <option key={flag} value={flag}>
                    {flag}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ot-staff" className="form-label">
                Assigned demo staff
              </label>
              <select
                id="ot-staff"
                className="form-select"
                value={form.assignedStaff}
                onChange={handleChange('assignedStaff')}
              >
                {staffOptions.map((staff) => (
                  <option key={staff} value={staff}>
                    {staff}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="ot-next" className="form-label">
                Next scheduled surgery note
              </label>
              <input
                id="ot-next"
                type="text"
                className="form-input"
                value={form.nextSurgery}
                onChange={handleChange('nextSurgery')}
                placeholder="e.g. SRG-2120 · 15:30"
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
          <button type="submit" form="theatre-form" className="btn-primary">
            {isEditing ? 'Save changes' : 'Add theatre'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TheatreForm;
