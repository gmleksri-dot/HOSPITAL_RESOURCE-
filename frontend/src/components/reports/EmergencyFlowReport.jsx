import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import SectionCard from '../common/SectionCard.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { FICTIONAL_WEEKLY_ED_TREND } from '../../utils/reportUtils.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

function EmergencyFlowReport({ visits = [] }) {
  const byPriority = ['Critical', 'Urgent', 'Normal'].map(
    (priority) => visits.filter((v) => v.priority === priority).length,
  );

  return (
    <>
      <SectionCard
        title="Emergency flow by priority"
        subtitle="Counts from current local demo queue"
      >
        {visits.length === 0 ? (
          <EmptyState
            title="No emergency visits"
            description="Add demo emergency visits to view this breakdown."
          />
        ) : (
          <>
            <div
              className="chart-frame"
              role="img"
              aria-label={`Emergency visits bar chart: ${byPriority[0]} Critical, ${byPriority[1]} Urgent, ${byPriority[2]} Normal.`}
            >
              <Bar
                data={{
                  labels: ['Critical', 'Urgent', 'Normal'],
                  datasets: [
                    {
                      label: 'Demo visits',
                      data: byPriority,
                      backgroundColor: ['#E5484D', '#F5A524', '#64748B'],
                      borderRadius: 6,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, ticks: { precision: 0 } },
                  },
                }}
              />
            </div>
            <p className="report-summary-note">
              Summary: {visits.length} total demo visit(s) tracked ({byPriority[0]}{' '}
              Critical, {byPriority[1]} Urgent, {byPriority[2]} Normal).
            </p>
          </>
        )}
      </SectionCard>

      <SectionCard
        title="Weekly ED trend (fictional demo)"
        subtitle="Explicitly seeded fictional historical values — not real hospital performance"
        className="reports-grid__full"
      >
        <div
          className="chart-frame"
          role="img"
          aria-label="Fictional weekly emergency department visit trend line chart."
        >
          <Line
            data={{
              labels: FICTIONAL_WEEKLY_ED_TREND.map((d) => d.day),
              datasets: [
                {
                  label: 'Fictional demo visits',
                  data: FICTIONAL_WEEKLY_ED_TREND.map((d) => d.visits),
                  borderColor: '#087E83',
                  backgroundColor: 'rgba(8, 126, 131, 0.12)',
                  tension: 0.35,
                  fill: true,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
              },
            }}
          />
        </div>
      </SectionCard>
    </>
  );
}

export default EmergencyFlowReport;
