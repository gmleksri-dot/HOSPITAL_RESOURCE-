import { ChevronLeft, ChevronRight, Eye, Pencil, Users } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';

function PatientTable({
  patients,
  totalCount,
  page,
  totalPages,
  onPageChange,
  onView,
  onEdit,
}) {
  if (patients.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No matching patients"
        description="Try adjusting your search query or status filter, or register a new demo patient."
      />
    );
  }

  return (
    <>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Patient ID</th>
              <th scope="col">Full name</th>
              <th scope="col">Age / Gender</th>
              <th scope="col">Department</th>
              <th scope="col">Registered</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td className="data-table__id">{patient.id}</td>
                <td>{patient.fullName}</td>
                <td className="tabular-nums">
                  {patient.age} · {patient.gender}
                </td>
                <td>{patient.department}</td>
                <td className="tabular-nums">{patient.registrationDate}</td>
                <td>
                  <StatusBadge label={patient.status} />
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn-icon-action"
                      onClick={() => onView(patient)}
                      aria-label={`View details for ${patient.fullName}`}
                      title="View details"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-action"
                      onClick={() => onEdit(patient)}
                      aria-label={`Edit record for ${patient.fullName}`}
                      title="Edit record"
                    >
                      <Pencil size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span className="pagination__info tabular-nums">
          Showing {patients.length} of {totalCount} records · Page {page} of{' '}
          {totalPages}
        </span>

        <div className="pagination__controls">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={15} aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}

export default PatientTable;
