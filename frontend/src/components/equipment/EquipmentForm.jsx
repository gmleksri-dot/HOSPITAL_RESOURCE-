import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EQUIPMENT_CATEGORIES } from '../../data/equipmentData.js';

function buildInitial(item) {
  if (item) {
    return {
      name: item.name,
      category: item.category,
      totalQuantity: String(item.totalQuantity),
      maintenanceQuantity: String(item.maintenanceQuantity),
    };
  }
  return {
    name: '',
    category: EQUIPMENT_CATEGORIES[0],
    totalQuantity: '1',
    maintenanceQuantity: '0',
  };
}

function EquipmentForm({ open, initialItem = null, error = '', onSubmit, onClose }) {
  const [form, setForm] = useState(() => buildInitial(initialItem));
  const [localError, setLocalError] = useState('');
  const isEditing = Boolean(initialItem);

  useEffect(() => {
    if (open) {
      setForm(buildInitial(initialItem));
      setLocalError('');
    }
  }, [open, initialItem]);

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
    if (!form.name.trim()) {
      setLocalError('Enter an equipment name.');
      return;
    }
    if (Number(form.totalQuantity) < 0 || Number(form.maintenanceQuantity) < 0) {
      setLocalError('Quantities must be zero or greater.');
      return;
    }
    onSubmit(form, initialItem?.id || null);
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="equip-form-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="equip-form-title" className="drawer-header__title">
              {isEditing ? `Edit ${initialItem.id}` : 'Add Equipment'}
            </h3>
            <p className="drawer-header__subtitle">
              Fictional inventory record stored locally.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close equipment form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="drawer-body" id="equip-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="eq-name" className="form-label">
                Equipment name
              </label>
              <input
                id="eq-name"
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  setLocalError('');
                }}
                placeholder="e.g. Patient Monitor"
                autoFocus
              />
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="eq-category" className="form-label">
                Category
              </label>
              <select
                id="eq-category"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="eq-total" className="form-label">
                Total quantity
              </label>
              <input
                id="eq-total"
                type="number"
                min="0"
                className="form-input"
                value={form.totalQuantity}
                onChange={(e) =>
                  setForm((p) => ({ ...p, totalQuantity: e.target.value }))
                }
              />
            </div>

            <div className="form-field">
              <label htmlFor="eq-maint" className="form-label">
                Maintenance quantity
              </label>
              <input
                id="eq-maint"
                type="number"
                min="0"
                className="form-input"
                value={form.maintenanceQuantity}
                onChange={(e) =>
                  setForm((p) => ({ ...p, maintenanceQuantity: e.target.value }))
                }
              />
            </div>

            {(localError || error) && (
              <div className="form-field form-field--full">
                <span className="form-error" role="alert">
                  {localError || error}
                </span>
              </div>
            )}
          </div>
        </form>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="equip-form" className="btn-primary">
            {isEditing ? 'Save changes' : 'Add equipment'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EquipmentForm;
