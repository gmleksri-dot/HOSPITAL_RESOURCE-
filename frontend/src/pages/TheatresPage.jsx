import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Plus, Search } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import TheatreStats from '../components/theatres/TheatreStats.jsx';
import TheatreCard from '../components/theatres/TheatreCard.jsx';
import TheatreDetailsDrawer from '../components/theatres/TheatreDetailsDrawer.jsx';
import TheatreForm from '../components/theatres/TheatreForm.jsx';
import {
  THEATRE_STATUSES,
  THEATRE_TYPES,
  theatreRepository,
} from '../data/theatreData.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/theatres.css';

function TheatresPage() {
  const [theatres, setTheatres] = useState(() => theatreRepository.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [editingTheatre, setEditingTheatre] = useState(null);
  const [selectedTheatreId, setSelectedTheatreId] = useState(null);
  const [statusError, setStatusError] = useState('');

  const stats = useMemo(() => theatreRepository.getStats(), [theatres]);
  const selectedTheatre = useMemo(
    () => theatres.find((t) => t.id === selectedTheatreId) || null,
    [theatres, selectedTheatreId],
  );

  const filteredTheatres = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return theatres.filter((t) => {
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesQuery && matchesType && matchesStatus;
    });
  }, [theatres, searchQuery, typeFilter, statusFilter]);

  const handleSubmit = (payload) => {
    const result = editingTheatre
      ? theatreRepository.update(editingTheatre.id, payload)
      : theatreRepository.create(payload);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setTheatres(result.theatres);
    setFormOpen(false);
    setEditingTheatre(null);
    setFormError('');
  };

  const handleUpdateStatus = (id, status) => {
    const result = theatreRepository.updateStatus(id, status);
    if (!result.ok) {
      setStatusError(result.error);
      return;
    }
    setStatusError('');
    setTheatres(result.theatres);
  };

  return (
    <section aria-label="Operation theatre management">
      <PageHeader
        title="Operation Theatres"
        description="Manage surgical suite availability, demo bookings, assigned staff, and equipment flags."
        actions={
          <>
            <span className="demo-pill">
              <span className="demo-pill__dot" aria-hidden="true" />
              <span>Demo data</span>
            </span>
            <Link to="/surgeries" className="btn-secondary">
              <span>Surgery schedule</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setEditingTheatre(null);
                setFormError('');
                setFormOpen(true);
              }}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add theatre</span>
            </button>
          </>
        }
      />

      <TheatreStats stats={stats} />

      <SectionCard
        title="Surgical suites"
        subtitle="Equipment readiness is a demo administrative flag, not clinical advice"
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
              placeholder="Search by theatre ID or name..."
              aria-label="Search theatres by ID or name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="patients-filter">
            <label htmlFor="ot-type-filter" className="patients-filter__label">
              Type
            </label>
            <select
              id="ot-type-filter"
              className="patients-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All types</option>
              {THEATRE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="patients-filter">
            <label htmlFor="ot-status-filter" className="patients-filter__label">
              Status
            </label>
            <select
              id="ot-status-filter"
              className="patients-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              {THEATRE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredTheatres.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No matching theatres"
            description="Try adjusting your search query or type/status filters."
          />
        ) : (
          <div className="theatres-grid">
            {filteredTheatres.map((theatre) => (
              <TheatreCard
                key={theatre.id}
                theatre={theatre}
                onView={(t) => {
                  setStatusError('');
                  setSelectedTheatreId(t.id);
                }}
                onEdit={(t) => {
                  setSelectedTheatreId(null);
                  setEditingTheatre(t);
                  setFormError('');
                  setFormOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </SectionCard>

      <TheatreDetailsDrawer
        theatre={selectedTheatre}
        statusError={statusError}
        onUpdateStatus={handleUpdateStatus}
        onClose={() => {
          setSelectedTheatreId(null);
          setStatusError('');
        }}
        onEdit={(t) => {
          setSelectedTheatreId(null);
          setEditingTheatre(t);
          setFormError('');
          setFormOpen(true);
        }}
      />

      <TheatreForm
        open={formOpen}
        initialTheatre={editingTheatre}
        error={formError}
        onSubmit={handleSubmit}
        onClose={() => {
          setFormOpen(false);
          setEditingTheatre(null);
          setFormError('');
        }}
      />
    </section>
  );
}

export default TheatresPage;
