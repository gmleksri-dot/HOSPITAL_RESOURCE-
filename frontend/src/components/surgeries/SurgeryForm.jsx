import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import ScheduleConflictAlert from './ScheduleConflictAlert.jsx';
import {
  DEMO_EQUIPMENT_CATALOG,
  SURGERY_STATUSES,
} from '../../data/surgeryData.js';
import { patientRepository } from '../../data/patientData.js';
import { doctorRepository } from '../../data/doctorData.js';
import { theatreRepository } from '../../data/theatreData.js';

function buildInitial(surgery, patients, doctors, theatres) {
  if (surgery) {
    return {
      patientId: surgery.patientId,
      surgeryType: surgery.surgeryType,
      surgeon: surgery.surgeon,
      theatre: surgery.theatre,
      startTime: surgery.startTime,
      endTime: surgery.endTime,
      requiredEquipment: [...(surgery.requiredEquipment || [])],
      status: surgery.status,
    };
  }
  return {
    patientId: patients[0]?.id || '',
    surgeryType: '',
    surgeon: doctors[0]?.name || '',
    theatre: theatres[0]?.name || '',
    startTime: '2026-12-26T15:00',
    endTime: '2026-12-26T16:30',
    requiredEquipment: ['Anesthesia Workstation'],
    status: 'Scheduled',
  };
}

function SurgeryForm({
  open,
  initialSurgery = null,
  conflicts = [],
  onSubmit,
  onClose,
}) {
  const patients = patientRepository.getAll();
  const doctors = doctorRepository.getAll();
  const theatres = theatreRepository.getAll();

  const [form, setForm] = useState(() =>
    buildInitial(initialSurgery, patients, doctors, theatres),
  );
  const [typeError, setTypeError] = useState('');
  const isEditing = Boolean(initialSurgery);

  useEffect(() => {
    if (open) {
      setForm(buildInitial(initialSurgery, patients, doctors, theatres));
      setTypeError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialSurgery]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleToggleEquipment = (name) => {
    setForm((prev) => {
      const exists = prev.requiredEquipment.includes(name);
      return {
        ...prev,
        requiredEquipment: exists
          ? prev.requiredEquipment.filter((item) => item !== name)
          : [...prev.requiredEquipment, name],
      };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.surgeryType.trim()) {
      setTypeError('Enter a surgery type.');
      return;
    }
    const patient = patients.find((p) => p.id === form.patientId);
    onSubmit(
      {
        ...form,
        surgeryType: form.surgeryType.trim(),
        patientName: patient ? patient.fullName : 'Demo Patient',
      },
      initialSurgery?.id || null,
    );
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="surgery-form-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="surgery-form-title" className="drawer-header__title">
              {isEditing ? `Edit ${initialSurgery.id}` : 'Schedule Surgery'}
            </h3>
            <p className="drawer-header__subtitle">
              Demo administrative booking with live conflict detection.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close surgery form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="surgery-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            {conflicts.length > 0 && (
              <div className="form-field form-field--full">
                <ScheduleConflictAlert conflicts={conflicts} />
              </div>
            )}

            <div className="form-field form-field--full">
              <label htmlFor="srg-patient" className="form-label">
                Patient
              </label>
              <select
                id="srg-patient"
                className="form-select"
                value={form.patientId}
                onChange={(e) => setForm((p) => ({ ...p, patientId: e.target.value }))}
              >
                {patients.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.id} — {pt.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="srg-type" className="form-label">
                Surgery type
              </label>
              <input
                id="srg-type"
                type="text"
                className={`form-input ${typeError ? 'form-input--error' : ''}`}
                value={form.surgeryType}
                onChange={(e) => {
                  setForm((p) => ({ ...p, surgeryType: e.target.value }));
                  if (typeError) setTypeError('');
                }}
                placeholder="e.g. Arthroscopic Repair (Demo)"
              />
              {typeError && <span className="form-error">{typeError}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="srg-surgeon" className="form-label">
                Assigned surgeon
              </label>
              <select
                id="srg-surgeon"
                className="form-select"
                value={form.surgeon}
                onChange={(e) => setForm((p) => ({ ...p, surgeon: e.target.value }))}
              >
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.name}>
                    {doc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="srg-theatre" className="form-label">
                Operation theatre
              </label>
              <select
                id="srg-theatre"
                className="form-select"
                value={form.theatre}
                onChange={(e) => setForm((p) => ({ ...p, theatre: e.target.value }))}
              >
                {theatres.map((th) => (
                  <option key={th.id} value={th.name}>
                    {th.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="srg-start" className="form-label">
                Start date &amp; time
              </label>
              <input
                id="srg-start"
                type="datetime-local"
                className="form-input"
                value={form.startTime}
                onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="srg-end" className="form-label">
                End date &amp; time
              </label>
              <input
                id="srg-end"
                type="datetime-local"
                className="form-input"
                value={form.endTime}
                onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))}
              />
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="srg-status" className="form-label">
                Status
              </label>
              <select
                id="srg-status"
                className="form-select"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                {SURGERY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <span className="form-label">Required equipment (demo pool)</span>
              <div className="equipment-checks">
                {DEMO_EQUIPMENT_CATALOG.map((item) => (
                  <label key={item.name} className="equipment-check">
                    <input
                      type="checkbox"
                      checked={form.requiredEquipment.includes(item.name)}
                      onChange={() => handleToggleEquipment(item.name)}
                    />
                    <span>
                      {item.name} ({item.quantity})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </form>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="surgery-form" className="btn-primary">
            {isEditing ? 'Save booking' : 'Create booking'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SurgeryForm;
