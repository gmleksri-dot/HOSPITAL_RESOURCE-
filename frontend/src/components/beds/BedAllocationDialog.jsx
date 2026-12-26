import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

function BedAllocationDialog({
  bed,
  patients,
  activePatientIds,
  error,
  onConfirm,
  onClose,
}) {
  const [patientId, setPatientId] = useState('');
  const [status, setStatus] = useState('Occupied');

  useEffect(() => {
    if (bed) {
      const firstFree = patients.find((p) => !activePatientIds.has(p.id));
      setPatientId(firstFree?.id || patients[0]?.id || '');
      setStatus('Occupied');
    }
  }, [bed, patients, activePatientIds]);

  useEffect(() => {
    if (!bed) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bed, onClose]);

  if (!bed) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    onConfirm(bed.id, patient, status);
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bed-alloc-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="bed-alloc-title" className="drawer-header__title">
              Allocate Bed {bed.bedNumber}
            </h3>
            <p className="drawer-header__subtitle">
              {bed.department} · {bed.bedType}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close bed allocation dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="bed-alloc-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="alloc-patient" className="form-label">
                Select demo patient
              </label>
              <select
                id="alloc-patient"
                className="form-select"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              >
                {patients.map((patient) => {
                  const assigned = activePatientIds.has(patient.id);
                  return (
                    <option key={patient.id} value={patient.id}>
                      {patient.id} — {patient.fullName}
                      {assigned ? ' (Already assigned)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="alloc-status" className="form-label">
                Allocation status
              </label>
              <select
                id="alloc-status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Occupied">Occupied</option>
                <option value="Reserved">Reserved</option>
              </select>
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
          <button type="submit" form="bed-alloc-form" className="btn-primary">
            Confirm allocation
          </button>
        </div>
      </div>
    </div>
  );
}

export default BedAllocationDialog;
