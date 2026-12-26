import { CalendarPlus, Pencil, Wrench } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { getAvailableUnits } from '../../data/equipmentData.js';

function EquipmentTable({ equipment, onEdit, onManageReservations }) {
  if (equipment.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No matching equipment"
        description="Try adjusting your search or category/availability filters."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Equipment</th>
            <th scope="col">Category</th>
            <th scope="col">Total</th>
            <th scope="col">Available</th>
            <th scope="col">Maintenance</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {equipment.map((item) => {
            const available = getAvailableUnits(item);
            const badgeLabel =
              available === 0
                ? 'Unavailable'
                : available === 1
                  ? 'Low stock'
                  : 'Available';
            const badgeVariant =
              available === 0
                ? 'danger'
                : available === 1
                  ? 'warning'
                  : 'success';

            return (
              <tr key={item.id}>
                <td className="data-table__id">{item.id}</td>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td className="tabular-nums">{item.totalQuantity}</td>
                <td className="tabular-nums">{available}</td>
                <td className="tabular-nums">{item.maintenanceQuantity}</td>
                <td>
                  <StatusBadge label={badgeLabel} variant={badgeVariant} />
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn-icon-action"
                      onClick={() => onManageReservations(item)}
                      aria-label={`Manage reservations for ${item.name}`}
                      title="Reservations"
                    >
                      <CalendarPlus size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-action"
                      onClick={() => onEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      title="Edit equipment"
                    >
                      <Pencil size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default EquipmentTable;
