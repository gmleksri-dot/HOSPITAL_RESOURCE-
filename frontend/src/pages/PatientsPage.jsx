import { useMemo, useState } from 'react';
import {
  Activity,
  BedDouble,
  CheckCircle2,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import PatientTable from '../components/patients/PatientTable.jsx';
import PatientForm from '../components/patients/PatientForm.jsx';
import PatientDetailsDrawer from '../components/patients/PatientDetailsDrawer.jsx';
import {
  PATIENT_STATUSES,
  patientRepository,
} from '../data/patientData.js';
import '../styles/dashboard.css';
import '../styles/patients.css';

const PAGE_SIZE = 6;

function PatientsPage() {
  const [patients, setPatients] = useState(() => patientRepository.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const stats = useMemo(() => {
    return {
      total: patients.length,
      admitted: patients.filter((p) => p.status === 'Admitted').length,
      observation: patients.filter((p) => p.status === 'Under observation').length,
      discharged: patients.filter((p) => p.status === 'Discharged').length,
    };
  }, [patients]);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [patients, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedPatients = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPatients.slice(start, start + PAGE_SIZE);
  }, [filteredPatients, safePage]);

  const handleOpenCreate = () => {
    setEditingPatient(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (patient) => {
    setSelectedPatient(null);
    setEditingPatient(patient);
    setFormOpen(true);
  };

  const handleSubmitForm = (payload) => {
    if (editingPatient) {
      patientRepository.update(editingPatient.id, payload);
    } else {
      patientRepository.create(payload);
      setPage(1);
    }
    setPatients(patientRepository.getAll());
    setFormOpen(false);
    setEditingPatient(null);
  };

  return (
    <section aria-label="Patient management">
      <PageHeader
        title="Patients"
        description="Register, search, and update fictional demo patient records stored locally."
        actions={
          <>
            <span className="demo-pill">
              <span className="demo-pill__dot" aria-hidden="true" />
              <span>Demo data</span>
            </span>
            <button type="button" className="btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} aria-hidden="true" />
              <span>Register patient</span>
            </button>
          </>
        }
      />

      <div className="stats-grid">
        <StatCard
          label="Total patients"
          value={String(stats.total)}
          detail="Stored in demo repository"
          accent="primary"
          icon={Users}
        />
        <StatCard
          label="Admitted"
          value={String(stats.admitted)}
          detail="Currently assigned to wards"
          accent="info"
          icon={BedDouble}
        />
        <StatCard
          label="Under observation"
          value={String(stats.observation)}
          detail="Pending clinical review"
          accent="secondary"
          icon={Activity}
        />
        <StatCard
          label="Discharged"
          value={String(stats.discharged)}
          detail="Completed demo stays"
          accent="primary"
          icon={CheckCircle2}
        />
      </div>

      <SectionCard
        title="Patient directory"
        subtitle="Non-sensitive fictional records persisted in browser localStorage"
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
              placeholder="Search by patient ID or name..."
              aria-label="Search patients by ID or name"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="patients-filter">
            <label htmlFor="patient-status-filter" className="patients-filter__label">
              Status
            </label>
            <select
              id="patient-status-filter"
              className="patients-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All statuses</option>
              {PATIENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <PatientTable
          patients={paginatedPatients}
          totalCount={filteredPatients.length}
          page={safePage}
          totalPages={totalPages}
          onPageChange={setPage}
          onView={setSelectedPatient}
          onEdit={handleOpenEdit}
        />
      </SectionCard>

      <PatientForm
        open={formOpen}
        initialPatient={editingPatient}
        onSubmit={handleSubmitForm}
        onClose={() => {
          setFormOpen(false);
          setEditingPatient(null);
        }}
      />

      <PatientDetailsDrawer
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
        onEdit={handleOpenEdit}
      />
    </section>
  );
}

export default PatientsPage;
