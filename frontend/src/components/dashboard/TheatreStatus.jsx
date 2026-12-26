import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { theatreRepository } from '../../data/theatreData.js';

function TheatreStatus() {
  const theatres = theatreRepository.getAll().map((t) => ({
    id: t.id,
    name: t.name,
    status: t.status,
    note: t.nextSurgery,
  }));
  return (
    <SectionCard
      title="Theatre status"
      subtitle="Six surgical suites across hospital wings"
      action={
        <Link to="/theatres" className="section-link">
          <span>View theatres</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
    >
      {theatres.length === 0 ? (
        <EmptyState
          title="No theatre records"
          description="No surgical suite statuses are available right now."
        />
      ) : (
        <div className="theatre-grid">
          {theatres.map((theatre) => (
            <article key={theatre.id} className="theatre-tile">
              <h4 className="theatre-tile__name">{theatre.name}</h4>
              <p className="theatre-tile__note">{theatre.note}</p>
              <div className="theatre-tile__footer">
                <StatusBadge label={theatre.status} />
              </div>
            </article>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export default TheatreStatus;
