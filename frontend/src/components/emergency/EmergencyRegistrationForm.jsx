import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EMERGENCY_PRIORITIES } from '../../data/emergencyData.js';
import { doctorRepository } from '../../data/doctorData.js';

function getCurrentTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function EmergencyRegistrationForm({ open, patients, onSubmit, onClose }) {
  const doctorOptions = [
    'Unassigned',
    ...doctorRepository.getAll().map((d) => d.name),
  ];
  const [patientId, setPatientId] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [arrivalTime, setArrivalTime] = useState(getCurrentTime());
  const [assignedDoctor, setAssignedDoctor] = useState('Unassigned');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPatientId(patients[0]?.id || '');
      setPriority('Normal');
      setArrivalTime(getCurrentTime());
      setAssignedDoctor('Unassigned');
      setError('');
    }
  }, [open, patients]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const selected = patients.find((p) => p.id === patientId);
    if (!selected) {
      setError('Select an existing demo patient to register a visit.');
      return;
    }
    if (!arrivalTime) {
      setError('Enter an arrival time.');
      return;
    }
    onSubmit({
      patientId: selected.id,
      patientName: selected.fullName,
      priority,
      arrivalTime,
      assignedDoctor,
      waitMinutes: 0,
    });
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ed-form-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="ed-form-title" className="drawer-header__title">
              Register Emergency Visit
            </h3>
            <p className="drawer-header__subtitle">
              Administrative intake only — priority is assigned by staff.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close emergency registration form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="ed-reg-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="ed-patient" className="form-label">
                Existing demo patient
              </label>
              <select
                id="ed-patient"
                className="form-select"
                value={patientId}
                onChange={(e) => {
                  setPatientId(e.target.value);
                  setError('');
                }}
              >
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.id} — {patient.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ed-priority" className="form-label">
                Staff-assigned priority
              </label>
              <select
                id="ed-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {EMERGENCY_PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ed-arrival" className="form-label">
                Arrival time
              </label>
              <input
                id="ed-arrival"
                type="time"
                className="form-input"
                value={arrivalTime}
                onChange={(e) => {
                  setArrivalTime(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="ed-doctor" className="form-label">
                Assign demo doctor (optional)
              </label>
              <select
                id="ed-doctor"
                className="form-select"
                value={assignedDoctor}
                onChange={(e) => setAssignedDoctor(e.target.value)}
              >
                {doctorOptions.map((doc) => (
                  <option key={doc} value={doc}>
                    {doc}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="form-field form-field--full">
                <span className="form-error">{error}</span>
              </div>
            )}
          </div>
        </form>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="ed-reg-form" className="btn-primary">
            Register visit
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmergencyRegistrationForm;
