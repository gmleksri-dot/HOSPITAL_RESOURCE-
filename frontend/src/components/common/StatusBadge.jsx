const STATUS_VARIANT_MAP = {
  Critical: 'danger',
  Urgent: 'warning',
  Normal: 'neutral',
  Available: 'success',
  'In surgery': 'info',
  'In progress': 'info',
  Cleaning: 'warning',
  Preparing: 'teal',
  Maintenance: 'danger',
  Scheduled: 'neutral',
  'In triage': 'danger',
  'Awaiting bay': 'warning',
  Assigned: 'teal',
  Waiting: 'neutral',
  Registered: 'teal',
  Admitted: 'info',
  'Under observation': 'warning',
  Discharged: 'success',
  'On duty': 'teal',
  'Off duty': 'neutral',
  Booked: 'warning',
  Ready: 'success',
  'Pending check': 'warning',
  'Service needed': 'danger',
  Completed: 'success',
  Cancelled: 'neutral',
};

function StatusBadge({ label, variant }) {
  const resolvedVariant = variant || STATUS_VARIANT_MAP[label] || 'neutral';
  return (
    <span className={`status-badge status-badge--${resolvedVariant}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export default StatusBadge;
