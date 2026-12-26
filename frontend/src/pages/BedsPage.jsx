import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import BedStats from '../components/beds/BedStats.jsx';
import BedGrid from '../components/beds/BedGrid.jsx';
import BedAllocationDialog from '../components/beds/BedAllocationDialog.jsx';
import {
  BED_DEPARTMENTS,
  BED_STATUSES,
  BED_TYPES,
  bedRepository,
} from '../data/bedData.js';
import { patientRepository } from '../data/patientData.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/beds.css';

function BedsPage() {
  const [beds, setBeds] = useState(() => bedRepository.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [allocatingBed, setAllocatingBed] = useState(null);
  const [allocError, setAllocError] = useState('');

  const patients = useMemo(() => patientRepository.getAll(), []);
  const stats = useMemo(() => bedRepository.getStats(), [beds]);
  const activePatientIds = useMemo(() => bedRepository.getActivePatientIds(), [beds]);

  const filteredBeds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beds.filter((bed) => {
      const matchesQuery = !q || bed.bedNumber.toLowerCase().includes(q);
      const matchesDept =
        departmentFilter === 'All' || bed.department === departmentFilter;
      const matchesType = typeFilter === 'All' || bed.bedType === typeFilter;
      const matchesStatus = statusFilter === 'All' || bed.status === statusFilter;
      return matchesQuery && matchesDept && matchesType && matchesStatus;
    });
  }, [beds, searchQuery, departmentFilter, typeFilter, statusFilter]);

  const handleConfirmAllocate = (bedId, patient, status) => {
    const result = bedRepository.allocate(bedId, patient, status);
    if (!result.ok) {
      setAllocError(result.error);
      return;
    }
    setBeds(result.beds);
    setAllocatingBed(null);
    setAllocError('');
  };

  const handleRelease = (bedId) => {
    setBeds(bedRepository.release(bedId));
  };

  const handleToggleMaintenance = (bedId) => {
    setBeds(bedRepository.toggleMaintenance(bedId));
  };

  return (
    <section aria-label="Bed management">
      <PageHeader
        title="Bed Management"
        description="Visual ward and acute bay bed board with local demo allocation controls."
        actions={
          <>
            <span className="demo-pill">
              <span className="demo-pill__dot" aria-hidden="true" />
              <span>Demo data</span>
            </span>
            <Link to="/emergency" className="btn-secondary">
              <span>Emergency queue</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </>
        }
      />

      <BedStats stats={stats} />

      <SectionCard
        title="Bed directory"
        subtitle="Click Allocate on any available bed to assign a demo patient"
      >
        <div className="beds-toolbar">
          <div className="patients-search">
            <Search
              size={16}
              className="patients-search__icon"
              aria-hidden="true"
            />
            <input
              type="search"
              className="patients-search__input"
              placeholder="Search by bed number..."
              aria-label="Search beds by number"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="patients-filter">
            <label htmlFor="bed-dept-filter" className="patients-filter__label">
              Department
            </label>
            <select
              id="bed-dept-filter"
              className="patients-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="All">All</option>
              {BED_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="patients-filter">
            <label htmlFor="bed-type-filter" className="patients-filter__label">
              Type
            </label>
            <select
              id="bed-type-filter"
              className="patients-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All</option>
              {BED_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="patients-filter">
            <label htmlFor="bed-status-filter" className="patients-filter__label">
              Status
            </label>
            <select
              id="bed-status-filter"
              className="patients-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              {BED_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <BedGrid
          beds={filteredBeds}
          onAllocate={(bed) => {
            setAllocError('');
            setAllocatingBed(bed);
          }}
          onRelease={handleRelease}
          onToggleMaintenance={handleToggleMaintenance}
        />
      </SectionCard>

      <BedAllocationDialog
        bed={allocatingBed}
        patients={patients}
        activePatientIds={activePatientIds}
        error={allocError}
        onConfirm={handleConfirmAllocate}
        onClose={() => {
          setAllocatingBed(null);
          setAllocError('');
        }}
      />
    </section>
  );
}

export default BedsPage;
