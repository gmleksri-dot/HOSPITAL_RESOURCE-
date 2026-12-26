import { useMemo, useState } from 'react';
import { AlertTriangle, Info, Plus } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import EmergencyStats from '../components/emergency/EmergencyStats.jsx';
import EmergencyQueue from '../components/emergency/EmergencyQueue.jsx';
import EmergencyRegistrationForm from '../components/emergency/EmergencyRegistrationForm.jsx';
import {
  EMERGENCY_PRIORITIES,
  EMERGENCY_STATUSES,
  emergencyRepository,
} from '../data/emergencyData.js';
import { patientRepository } from '../data/patientData.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/emergency.css';

function EmergencyPage() {
  const [visits, setVisits] = useState(() => emergencyRepository.getAll());
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);

  const patients = useMemo(() => patientRepository.getAll(), []);

  const stats = useMemo(() => emergencyRepository.getStats(), [visits]);

  const filteredVisits = useMemo(() => {
    return visits.filter((visit) => {
      const matchesPriority =
        priorityFilter === 'All' || visit.priority === priorityFilter;
      const matchesStatus =
        statusFilter === 'All' || visit.status === statusFilter;
      return matchesPriority && matchesStatus;
    });
  }, [visits, priorityFilter, statusFilter]);

  const handleRegister = (payload) => {
    emergencyRepository.create(payload);
    setVisits(emergencyRepository.getAll());
    setFormOpen(false);
  };

  const handleAssignDoctor = (id, doctor) => {
    setVisits(emergencyRepository.updateDoctor(id, doctor));
  };

  const handleUpdateStatus = (id, status) => {
    setVisits(emergencyRepository.updateStatus(id, status));
  };

  return (
    <section aria-label="Emergency department management">
      <PageHeader
        title="Emergency Department"
        description="Coordinate staff-assigned emergency visit queues, doctor assignments, and bed allocation links."
        actions={
          <>
            <span className="demo-pill">
              <span className="demo-pill__dot" aria-hidden="true" />
              <span>Demo data</span>
            </span>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setFormOpen(true)}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Register visit</span>
            </button>
          </>
        }
      />

      <div className="ed-disclaimer" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          Administrative demonstration only. Priorities are manually assigned by
          staff for demo tracking; this interface does not perform clinical
          triage or automated urgency assessment.
        </span>
      </div>

      <EmergencyStats stats={stats} />

      <SectionCard
        title="Emergency queue"
        subtitle="Sorted automatically by priority, then arrival time"
      >
        <div className="ed-filters">
          <div className="patients-filter">
            <label htmlFor="ed-priority-filter" className="patients-filter__label">
              Priority
            </label>
            <select
              id="ed-priority-filter"
              className="patients-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All priorities</option>
              {EMERGENCY_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div className="patients-filter">
            <label htmlFor="ed-status-filter" className="patients-filter__label">
              Status
            </label>
            <select
              id="ed-status-filter"
              className="patients-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              {EMERGENCY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <EmergencyQueue
          visits={filteredVisits}
          onAssignDoctor={handleAssignDoctor}
          onUpdateStatus={handleUpdateStatus}
        />
      </SectionCard>

      <div className="ed-alerts-strip" aria-label="Department resource alerts">
        <div className="alert-item alert-item--warning">
          <div className="alert-item__icon" aria-hidden="true">
            <AlertTriangle size={16} strokeWidth={2} />
          </div>
          <div className="alert-item__content">
            <div className="alert-item__top">
              <span className="alert-item__title">
                Acute bay capacity watch (demo)
              </span>
              <span className="alert-item__time tabular-nums">Live demo</span>
            </div>
            <p className="alert-item__description">
              {stats.waiting} fictional visit{stats.waiting === 1 ? '' : 's'}{' '}
              currently waiting for bay assignment or status update.
            </p>
          </div>
        </div>

        <div className="alert-item alert-item--info">
          <div className="alert-item__icon" aria-hidden="true">
            <Info size={16} strokeWidth={2} />
          </div>
          <div className="alert-item__content">
            <div className="alert-item__top">
              <span className="alert-item__title">
                Doctor coverage reminder (demo)
              </span>
              <span className="alert-item__time tabular-nums">Shift A</span>
            </div>
            <p className="alert-item__description">
              Assign available demo clinicians directly from the queue table or
              link cases to Bed Management.
            </p>
          </div>
        </div>
      </div>

      <EmergencyRegistrationForm
        open={formOpen}
        patients={patients}
        onSubmit={handleRegister}
        onClose={() => setFormOpen(false)}
      />
    </section>
  );
}

export default EmergencyPage;
