import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import SectionCard from '../common/SectionCard.jsx';
import EmptyState from '../common/EmptyState.jsx';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function TheatreUtilizationReport({ summary }) {
  const { byTheatre, totalBookedHours, totalAvailableHours, rate } = summary;

  return (
    <SectionCard
      title="Theatre utilization"
      subtitle="Booked demo hours ÷ configured available hours (8h/suite)"
      className="reports-grid__full"
    >
      {byTheatre.length === 0 ? (
        <EmptyState
          title="No theatre data"
          description="Add operation theatres to compute utilization."
        />
      ) : (
        <>
          <div
            className="chart-frame"
            role="img"
            aria-label={`Theatre utilization bar chart showing ${totalBookedHours} booked hours out of ${totalAvailableHours} available hours (${rate}%).`}
          >
            <Bar
              data={{
                labels: byTheatre.map((t) => t.name),
                datasets: [
                  {
                    label: 'Booked hours',
                    data: byTheatre.map((t) => t.bookedHours),
                    backgroundColor: '#087E83',
                    borderRadius: 6,
                  },
                  {
                    label: 'Configured available hours',
                    data: byTheatre.map((t) => t.availableHours),
                    backgroundColor: '#E5EAF0',
                    borderRadius: 6,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: { beginAtZero: true },
                },
              }}
            />
          </div>
          <p className="report-summary-note">
            Summary: {totalBookedHours} booked demo hour(s) across{' '}
            {totalAvailableHours} configured available hour(s) ({rate}% overall
            utilization).
          </p>
        </>
      )}
    </SectionCard>
  );
}

export default TheatreUtilizationReport;
