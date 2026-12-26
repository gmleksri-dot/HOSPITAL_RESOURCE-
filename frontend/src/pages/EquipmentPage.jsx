import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import EquipmentStats from '../components/equipment/EquipmentStats.jsx';
import EquipmentTable from '../components/equipment/EquipmentTable.jsx';
import EquipmentForm from '../components/equipment/EquipmentForm.jsx';
import EquipmentReservationPanel from '../components/equipment/EquipmentReservationPanel.jsx';
import {
  EQUIPMENT_CATEGORIES,
  equipmentRepository,
  getAvailableUnits,
} from '../data/equipmentData.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/equipment.css';

function EquipmentPage() {
  const [equipment, setEquipment] = useState(() => equipmentRepository.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formError, setFormError] = useState('');

  const [selectedItemId, setSelectedItemId] = useState(null);
  const [reserveError, setReserveError] = useState('');

  const stats = useMemo(() => equipmentRepository.getStats(), [equipment]);
  const selectedItem = useMemo(
    () => equipment.find((e) => e.id === selectedItemId) || null,
    [equipment, selectedItemId],
  );

  const lowStockItems = useMemo(
    () => equipment.filter((e) => getAvailableUnits(e) <= 1),
    [equipment],
  );

  const filteredEquipment = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return equipment.filter((item) => {
      const available = getAvailableUnits(item);
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      const matchesAvailability =
        availabilityFilter === 'All' ||
        (availabilityFilter === 'Available' && available > 1) ||
        (availabilityFilter === 'Low stock' && available === 1) ||
        (availabilityFilter === 'Unavailable' && available === 0);
      return matchesQuery && matchesCategory && matchesAvailability;
    });
  }, [equipment, searchQuery, categoryFilter, availabilityFilter]);

  const handleSave = (payload, editingId) => {
    const result = equipmentRepository.save(payload, editingId);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setEquipment(result.equipment);
    setFormOpen(false);
    setEditingItem(null);
    setFormError('');
  };

  const handleReserve = (equipmentId, details) => {
    const result = equipmentRepository.reserve(equipmentId, details);
    if (!result.ok) {
      setReserveError(result.error);
      return;
    }
    setEquipment(result.equipment);
    setReserveError('');
  };

  const handleRelease = (equipmentId, reservationId) => {
    setEquipment(equipmentRepository.releaseReservation(equipmentId, reservationId));
  };

  return (
    <section aria-label="Equipment resource management">
      <PageHeader
        title="Equipment"
        description="Track fictional equipment quantities, maintenance counts, and surgery reservations."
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
                setEditingItem(null);
                setFormError('');
                setFormOpen(true);
              }}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add equipment</span>
            </button>
          </>
        }
      />

      <EquipmentStats stats={stats} />

      {lowStockItems.length > 0 && (
        <div className="low-stock-strip" aria-label="Low availability alerts">
          {lowStockItems.map((item) => (
            <div key={item.id} className="alert-item alert-item--warning">
              <div className="alert-item__icon" aria-hidden="true">
                <AlertTriangle size={16} />
              </div>
              <div className="alert-item__content">
                <div className="alert-item__top">
                  <span className="alert-item__title">{item.name}</span>
                  <span className="alert-item__time tabular-nums">
                    {getAvailableUnits(item)} free
                  </span>
                </div>
                <p className="alert-item__description">
                  Low availability in fictional demo inventory ({item.category}).
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <SectionCard
        title="Inventory directory"
        subtitle="Demo inventory only — does not represent real medical equipment readiness"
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
              placeholder="Search equipment by name or ID..."
              aria-label="Search equipment"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="patients-select"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All categories</option>
            {EQUIPMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="patients-select"
            aria-label="Filter by availability"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
          >
            <option value="All">All availability</option>
            <option value="Available">Available</option>
            <option value="Low stock">Low stock</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>

        <EquipmentTable
          equipment={filteredEquipment}
          onEdit={(item) => {
            setEditingItem(item);
            setFormError('');
            setFormOpen(true);
          }}
          onManageReservations={(item) => {
            setReserveError('');
            setSelectedItemId(item.id);
          }}
        />
      </SectionCard>

      <EquipmentForm
        open={formOpen}
        initialItem={editingItem}
        error={formError}
        onSubmit={handleSave}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
          setFormError('');
        }}
      />

      <EquipmentReservationPanel
        item={selectedItem}
        error={reserveError}
        onReserve={handleReserve}
        onRelease={handleRelease}
        onClose={() => {
          setSelectedItemId(null);
          setReserveError('');
        }}
      />
    </section>
  );
}

export default EquipmentPage;
