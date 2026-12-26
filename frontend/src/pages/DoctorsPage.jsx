import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Plus,
  Search,
  Stethoscope,
  Users,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import DoctorCard from '../components/doctors/DoctorCard.jsx';
import DoctorForm from '../components/doctors/DoctorForm.jsx';
import DoctorDetailsDrawer from '../components/doctors/DoctorDetailsDrawer.jsx';
import { DOCTOR_STATUSES, doctorRepository } from '../data/doctorData.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/doctors.css';

function DoctorsPage() {
  const [doctors, setDoctors] = useState(() => doctorRepository.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const stats = useMemo(() => doctorRepository.getStats(), [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const matchesStatus =
        statusFilter === 'All' || doctor.status === statusFilter;
      const matchesQuery =
        !q ||
        doctor.name.toLowerCase().includes(q) ||
        doctor.id.toLowerCase().includes(q) ||
        doctor.specialization.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [doctors, searchQuery, statusFilter]);

  const handleOpenCreate = () => {
    setEditingDoctor(null);
    setFormError('');
    setFormOpen(true);
  };

  const handleOpenEdit = (doctor) => {
    setSelectedDoctor(null);
    setEditingDoctor(doctor);
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (payload) => {
    const result = editingDoctor
      ? doctorRepository.update(editingDoctor.id, payload)
      : doctorRepository.create(payload);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setDoctors(result.doctors);
    setFormOpen(false);
    setEditingDoctor(null);
    setFormError('');
  };

  return (
    <section aria-label="Doctors and staff management">
      <PageHeader
        title="Doctors"
        description="Manage fictional clinician profiles, shifts, availability, and current demo assignments."
        actions={
          <>
            <span className="demo-pill">
              <span className="demo-pill__dot" aria-hidden="true" />
              <span>Demo data</span>
            </span>
            <button type="button" className="btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} aria-hidden="true" />
              <span>Add doctor</span>
            </button>
          </>
        }
      />

      <div className="stats-grid">
        <StatCard
          label="Total doctors"
          value={String(stats.total)}
          detail="Active directory profiles"
          accent="primary"
          icon={Users}
        />
        <StatCard
          label="Available"
          value={String(stats.available)}
          detail="Ready for assignment"
          accent="secondary"
          icon={CheckCircle2}
        />
        <StatCard
          label="On duty"
          value={String(stats.onDuty)}
          detail="Assigned to shifts & wards"
          accent="info"
          icon={Stethoscope}
        />
        <StatCard
          label="In surgery"
          value={String(stats.inSurgery)}
          detail="Active in operating suites"
          accent="danger"
          icon={Activity}
        />
      </div>

      <SectionCard
        title="Doctor directory"
        subtitle="Fictional clinician profiles using initials avatars"
      >
        <div className="patients-toolbar">
          <div className="patients-search">
            <Search
              size={16}
              className="patients-search__icon"
              aria-hidden="true"
            />
            <input
              type="search"
              className="patients-search__input"
              placeholder="Search by name, ID, or specialization..."
              aria-label="Search doctors by name, ID, or specialization"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="patients-filter">
            <label htmlFor="doc-status-filter" className="patients-filter__label">
              Availability
            </label>
            <select
              id="doc-status-filter"
              className="patients-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              {DOCTOR_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredDoctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No matching doctors"
            description="Try clearing your search or availability filter, or add a new fictional profile."
          />
        ) : (
          <div className="doctors-grid">
            {filteredDoctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                onView={setSelectedDoctor}
                onEdit={handleOpenEdit}
              />
            ))}
          </div>
        )}
      </SectionCard>

      <DoctorForm
        open={formOpen}
        initialDoctor={editingDoctor}
        error={formError}
        onSubmit={handleSubmit}
        onClose={() => {
          setFormOpen(false);
          setEditingDoctor(null);
          setFormError('');
        }}
      />

      <DoctorDetailsDrawer
        doctor={selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
        onEdit={handleOpenEdit}
      />
    </section>
  );
}

export default DoctorsPage;
