import StatusBadge from '../common/StatusBadge.jsx';
import { formatShortTime } from '../../utils/schedulingUtils.js';

function SurgeryTimeline({ surgeries, theatres }) {
  return (
    <div className="surgery-timeline" aria-label="Theatre-based surgery timeline">
      {theatres.map((theatre) => {
        const items = surgeries.filter((s) => s.theatre === theatre.name);
        return (
          <div key={theatre.id} className="timeline-col">
            <div className="timeline-col__head">
              <span className="timeline-col__title">{theatre.name}</span>
              <span className="timeline-col__count tabular-nums">
                {items.length}
              </span>
            </div>

            {items.length === 0 ? (
              <p className="timeline-card__meta">No bookings scheduled</p>
            ) : (
              items.map((s) => (
                <article
                  key={s.id}
                  className={`timeline-card ${s.status === 'Cancelled' ? 'timeline-card--cancelled' : ''}`}
                >
                  <span className="timeline-card__time tabular-nums">
                    {formatShortTime(s.startTime)}–{formatShortTime(s.endTime)}
                  </span>
                  <span className="timeline-card__title">
                    {s.id} · {s.surgeryType}
                  </span>
                  <span className="timeline-card__meta">
                    {s.patientId} · {s.surgeon}
                  </span>
                  <div>
                    <StatusBadge label={s.status} />
                  </div>
                </article>
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}

export default SurgeryTimeline;
