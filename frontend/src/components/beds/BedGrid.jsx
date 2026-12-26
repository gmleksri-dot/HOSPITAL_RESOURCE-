import { BedDouble } from 'lucide-react';
import BedCard from './BedCard.jsx';
import EmptyState from '../common/EmptyState.jsx';

function BedGrid({ beds, onAllocate, onRelease, onToggleMaintenance }) {
  if (beds.length === 0) {
    return (
      <EmptyState
        icon={BedDouble}
        title="No matching beds"
        description="Try adjusting your bed number search or department, type, and status filters."
      />
    );
  }

  return (
    <div className="beds-grid">
      {beds.map((bed) => (
        <BedCard
          key={bed.id}
          bed={bed}
          onAllocate={onAllocate}
          onRelease={onRelease}
          onToggleMaintenance={onToggleMaintenance}
        />
      ))}
    </div>
  );
}

export default BedGrid;
