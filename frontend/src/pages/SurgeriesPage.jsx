import { useMemo, useState } from 'react';
import { CalendarDays, Info, List, Plus, Search } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import SurgeryTable from '../components/surgeries/SurgeryTable.jsx';
import SurgeryTimeline from '../components/surgeries/SurgeryTimeline.jsx';
import SurgeryForm from '../components/surgeries/SurgeryForm.jsx';
import { SURGERY_STATUSES, surgeryRepository } from '../data/surgeryData.js';
import { theatreRepository } from '../data/theatreData.js';
import { doctorRepository } from '../data/doctorData.js';
import { getDatePart } from '../utils/schedulingUtils.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/emergency.css';
import '../styles/surgeries.css';

function SurgeriesPage() {
  const [surgeries, setSurgeries] = useState(() => surgeryRepository.getAll());
  const [viewMode, setViewMode] = useState('table');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [theatreFilter, setTheatreFilter] = useState('All');
  const [surgeonFilter, setSurgeonFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingSurgery, setEditingSurgery] = useState(null);
  const [conflicts, setConflicts] = useState([]);

  const theatres = useMemo(() => theatreRepository.getAll(), []);
  const doctors = useMemo(() => doctorRepository.getAll(), []);

  const filteredSurgeries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return surgeries.filter((s) => {
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.patientId.toLowerCase().includes(q);
      const matchesDate = !dateFilter || getDatePart(s.startTime) === dateFilter;
      const matchesTheatre =
        theatreFilter === 'All' || s.theatre === theatreFilter;
      const matchesSurgeon =
        surgeonFilter === 'All' || s.surgeon === surgeonFilter;
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      return (
        matchesQuery &&
        matchesDate &&
        matchesTheatre &&
        matchesSurgeon &&
        matchesStatus
      );
    });
  }, [surgeries, searchQuery, dateFilter, theatreFilter, surgeonFilter, statusFilter]);

  const handleSave = (payload, editingId) => {
    const result = surgeryRepository.save(payload, editingId);
    if (!result.ok) {
      setConflicts(result.conflicts);
      return;
    }
    setSurgeries(result.surgeries);
    setConflicts([]);
    setFormOpen(false);
    setEditingSurgery(null);
  };

  const handleCancel = (id) => {
    setSurgeries(surgeryRepository.cancel(id));
  };

  return (
    <section aria-label="Surgery scheduling">
      <PageHeader
        title="Surgery Schedule"
        description="Coordinate demo bookings with automated theatre, surgeon, and equipment conflict checks."
        actions={
          <>
            <span className="demo-pill">
              <span className="demo-pill__dot" aria-hidden="true" />
              <span>Demo data</span>
            </span>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setEditingSurgery(null);
                setConflicts([]);
                setFormOpen(true);
              }}
            >
              <Plus size={16} aria-hidden="true" />
              <span>New booking</span>
            </button>
          </>
        }
      />

      <div className="ed-disclaimer" role="note">
        <Info size={16} aria-hidden="true" />
        <span>
          Fictional administrative scheduling prototype. Production hospital
          scheduling requires backend validation and concurrency control.
        </span>
      </div>

      <SectionCard
        title="Surgical calendar"
        subtitle="Cancelled bookings are ignored during overlap checks"
        action={
          <div className="view-toggle" role="tablist" aria-label="Schedule view">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              className={`view-toggle__btn ${viewMode === 'table' ? 'view-toggle__btn--active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <List size={14} aria-hidden="true" />
              <span>Table</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'timeline'}
              className={`view-toggle__btn ${viewMode === 'timeline' ? 'view-toggle__btn--active' : ''}`}
              onClick={() => setViewMode('timeline')}
            >
              <CalendarDays size={14} aria-hidden="true" />
              <span>Timeline</span>
            </button>
          </div>
        }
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
              placeholder="Search by surgery ID or patient ID..."
              aria-label="Search surgeries by surgery ID or patient ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <input
            type="date"
            className="patients-select"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />

          <select
            className="patients-select"
            aria-label="Filter by theatre"
            value={theatreFilter}
            onChange={(e) => setTheatreFilter(e.target.value)}
          >
            <option value="All">All theatres</option>
            {theatres.map((t) => (
              <option key={t.id} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            className="patients-select"
            aria-label="Filter by surgeon"
            value={surgeonFilter}
            onChange={(e) => setSurgeonFilter(e.target.value)}
          >
            <option value="All">All surgeons</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            className="patients-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All statuses</option>
            {SURGERY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {viewMode === 'table' ? (
          <SurgeryTable
            surgeries={filteredSurgeries}
            onEdit={(surgery) => {
              setEditingSurgery(surgery);
              setConflicts([]);
              setFormOpen(true);
            }}
            onCancel={handleCancel}
          />
        ) : (
          <SurgeryTimeline surgeries={filteredSurgeries} theatres={theatres} />
        )}
      </SectionCard>

      <SurgeryForm
        open={formOpen}
        initialSurgery={editingSurgery}
        conflicts={conflicts}
        onSubmit={handleSave}
        onClose={() => {
          setFormOpen(false);
          setEditingSurgery(null);
          setConflicts([]);
        }}
      />
    </section>
  );
}

export default SurgeriesPage;
