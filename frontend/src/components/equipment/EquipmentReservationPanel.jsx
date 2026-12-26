import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { surgeryRepository } from '../../data/surgeryData.js';
import { formatShortTime } from '../../utils/schedulingUtils.js';

function EquipmentReservationPanel({
  item,
  error,
  onReserve,
  onRelease,
  onClose,
}) {
  const surgeries = surgeryRepository
    .getAll()
    .filter((s) => s.status !== 'Cancelled');

  const [surgeryId, setSurgeryId] = useState(surgeries[0]?.id || '');
  const [quantity, setQuantity] = useState('1');

  useEffect(() => {
    if (item) {
      setSurgeryId(surgeries[0]?.id || '');
      setQuantity('1');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item]);

  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const surgery = surgeries.find((s) => s.id === surgeryId);
    if (!surgery) return;
    onReserve(item.id, {
      surgeryId: surgery.id,
      quantity: Number(quantity),
      startTime: surgery.startTime,
      endTime: surgery.endTime,
    });
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="res-panel-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 id="res-panel-title" className="drawer-header__title">
              {item.name}
            </h3>
            <p className="drawer-header__subtitle">
              {item.id} · Demo reservations ({item.totalQuantity - item.maintenanceQuantity} usable)
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-action"
            onClick={onClose}
            aria-label="Close reservations panel"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="res-surgery" className="form-label">
                  Reserve for surgery
                </label>
                <select
                  id="res-surgery"
                  className="form-select"
                  value={surgeryId}
                  onChange={(e) => setSurgeryId(e.target.value)}
                >
                  {surgeries.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} · {formatShortTime(s.startTime)}–{formatShortTime(s.endTime)} ({s.theatre})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="res-qty" className="form-label">
                  Units
                </label>
                <input
                  id="res-qty"
                  type="number"
                  min="1"
                  className="form-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div className="form-field">
                <span className="form-label">&nbsp;</span>
                <button type="submit" className="btn-primary">
                  Reserve
                </button>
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

          <div className="reservation-list">
            <h4 className="detail-item__label">Active demo reservations</h4>
            {(item.reservations || []).length === 0 ? (
              <p className="reservation-item__meta">
                No active reservations for this item.
              </p>
            ) : (
              item.reservations.map((res) => (
                <div key={res.id} className="reservation-item">
                  <div>
                    <div className="reservation-item__title">
                      {res.surgeryId} · {res.quantity} unit(s)
                    </div>
                    <div className="reservation-item__meta tabular-nums">
                      {formatShortTime(res.startTime)}–{formatShortTime(res.endTime)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-icon-action"
                    onClick={() => onRelease(item.id, res.id)}
                    aria-label={`Release reservation for ${res.surgeryId}`}
                    title="Release reservation"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default EquipmentReservationPanel;
