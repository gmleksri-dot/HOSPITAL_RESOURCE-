import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import SectionCard from '../common/SectionCard.jsx';
import EmptyState from '../common/EmptyState.jsx';

ChartJS.register(ArcElement, Tooltip, Legend);

function BedUtilizationReport({ summary }) {
  const { occupied, available, maintenance, total, rate } = summary;

  return (
    <SectionCard
      title="Bed utilization"
      subtitle="Occupied beds ÷ total beds × 100 (demo records)"
    >
      {total === 0 ? (
        <EmptyState
          title="Insufficient bed data"
          description="No beds match the selected filter criteria."
        />
      ) : (
        <>
          <div
            className="chart-frame chart-frame--doughnut"
            role="img"
            aria-label={`Bed utilization doughnut chart showing ${rate}% occupancy: ${occupied} occupied or reserved, ${available} available, and ${maintenance} in maintenance.`}
          >
            <Doughnut
              data={{
                labels: ['Occupied / Reserved', 'Available', 'Maintenance'],
                datasets: [
                  {
                    data: [occupied, available, maintenance],
                    backgroundColor: ['#14283F', '#087E83', '#F5A524'],
                    borderColor: '#FFFFFF',
                    borderWidth: 3,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: {
                  legend: { position: 'bottom' },
                },
              }}
            />
          </div>
          <p className="report-summary-note">
            Summary: {rate}% occupancy across {total} filtered bed(s) ({occupied}{' '}
            occupied/reserved, {available} available, {maintenance} maintenance).
          </p>
        </>
      )}
    </SectionCard>
  );
}

export default BedUtilizationReport;
