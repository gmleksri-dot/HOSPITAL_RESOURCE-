import StatusBadge from '../common/StatusBadge.jsx';

const PRIORITY_VARIANTS = {
  Critical: 'danger',
  Urgent: 'warning',
  Normal: 'neutral',
};

function PriorityBadge({ priority }) {
  return (
    <StatusBadge
      label={priority}
      variant={PRIORITY_VARIANTS[priority] || 'neutral'}
    />
  );
}

export default PriorityBadge;
