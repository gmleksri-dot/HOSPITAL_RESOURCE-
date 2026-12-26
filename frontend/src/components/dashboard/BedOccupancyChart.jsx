import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionCard from '../common/SectionCard.jsx';
import { bedRepository } from '../../data/bedData.js';

ChartJS.register(ArcElement, Tooltip, Legend);

function BedOccupancyChart() {
  const bedStats = bedRepository.getStats();
  const occupied = bedStats.occupied + bedStats.reserved;
  const { available, maintenance, total } = bedStats;
  const occupancyRate = bedStats.occupancyRate;

  const chartData = {
    labels: ['Occupied', 'Available', 'Maintenance'],
    datasets: [
      {
        data: [occupied, available, maintenance],
        backgroundColor: ['#14283F', '#087E83', '#F5A524'],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    cutout: '72%',
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#14283F',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (context) => {
            const value = context.raw ?? 0;
            const pct = total > 0 ? Math.round((value / total) * 100) : 0;
            return ` ${context.label}: ${value} beds (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <SectionCard
      title="Bed occupancy"
      subtitle={`Distribution across ${total} total hospital beds`}
      action={
        <Link to="/beds" className="section-link">
          <span>View beds</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
    >
      <div className="occupancy-layout">
        <div
          className="occupancy-chart"
          role="img"
          aria-label={`Bed occupancy doughnut chart: ${occupied} occupied (${occupancyRate}%), ${available} available, and ${maintenance} in maintenance out of ${total} total beds.`}
        >
          <Doughnut data={chartData} options={chartOptions} />
          <div className="occupancy-chart__center" aria-hidden="true">
            <span className="occupancy-chart__value tabular-nums">
              {occupancyRate}%
            </span>
            <span className="occupancy-chart__label">Occupied</span>
          </div>
        </div>

        <ul className="occupancy-legend" aria-label="Bed occupancy breakdown">
          <li className="occupancy-legend__item">
            <span className="occupancy-legend__left">
              <span
                className="occupancy-legend__swatch occupancy-legend__swatch--occupied"
                aria-hidden="true"
              />
              <span className="occupancy-legend__name">Occupied</span>
            </span>
            <span className="occupancy-legend__count tabular-nums">
              {occupied}
            </span>
          </li>
          <li className="occupancy-legend__item">
            <span className="occupancy-legend__left">
              <span
                className="occupancy-legend__swatch occupancy-legend__swatch--available"
                aria-hidden="true"
              />
              <span className="occupancy-legend__name">Available</span>
            </span>
            <span className="occupancy-legend__count tabular-nums">
              {available}
            </span>
          </li>
          <li className="occupancy-legend__item">
            <span className="occupancy-legend__left">
              <span
                className="occupancy-legend__swatch occupancy-legend__swatch--maintenance"
                aria-hidden="true"
              />
              <span className="occupancy-legend__name">Maintenance</span>
            </span>
            <span className="occupancy-legend__count tabular-nums">
              {maintenance}
            </span>
          </li>
        </ul>
      </div>

      <p className="sr-only">
        Summary: Out of {total} hospital beds, {occupied} are occupied,{' '}
        {available} are available, and {maintenance} are under maintenance.
      </p>
    </SectionCard>
  );
}

export default BedOccupancyChart;
