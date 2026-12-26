import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';
import ResourceSummaryReport from '../components/reports/ResourceSummaryReport.jsx';
import BedUtilizationReport from '../components/reports/BedUtilizationReport.jsx';
import EmergencyFlowReport from '../components/reports/EmergencyFlowReport.jsx';
import TheatreUtilizationReport from '../components/reports/TheatreUtilizationReport.jsx';
import { BED_DEPARTMENTS, bedRepository } from '../data/bedData.js';
import { emergencyRepository } from '../data/emergencyData.js';
import { theatreRepository } from '../data/theatreData.js';
import { surgeryRepository } from '../data/surgeryData.js';
import { equipmentRepository } from '../data/equipmentData.js';
import {
  calculateBedOccupancy,
  calculateEmergencyAvgWait,
  calculateEquipmentAvailability,
  calculateTheatreUtilization,
  exportToCsv,
} from '../utils/reportUtils.js';
import '../styles/dashboard.css';
import '../styles/patients.css';
import '../styles/reports.css';

function ReportsPage() {
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [dateRange, setDateRange] = useState('7d');

  const allBeds = useMemo(() => bedRepository.getAll(), []);
  const allVisits = useMemo(() => emergencyRepository.getAll(), []);
  const allTheatres = useMemo(() => theatreRepository.getAll(), []);
  const allSurgeries = useMemo(() => surgeryRepository.getAll(), []);
  const allEquipment = useMemo(() => equipmentRepository.getAll(), []);

  const filteredBeds = useMemo(
    () =>
      departmentFilter === 'All'
        ? allBeds
        : allBeds.filter((b) => b.department === departmentFilter),
    [allBeds, departmentFilter],
  );

  const bedSummary = useMemo(
    () => calculateBedOccupancy(filteredBeds),
    [filteredBeds],
  );
  const edSummary = useMemo(
    () => calculateEmergencyAvgWait(allVisits),
    [allVisits],
  );
  const theatreSummary = useMemo(
    () => calculateTheatreUtilization(allTheatres, allSurgeries),
    [allTheatres, allSurgeries],
  );
  const equipmentSummary = useMemo(
    () => calculateEquipmentAvailability(allEquipment),
    [allEquipment],
  );

  const handleExportCsv = () => {
    exportToCsv('mediresource-demo-report.csv', [
      {
        Metric: 'Bed Occupancy (%)',
        Value: bedSummary.rate,
        Detail: `${bedSummary.occupied} of ${bedSummary.total} beds`,
      },
      {
        Metric: 'Average ED Wait (min)',
        Value: edSummary.avgWaitMinutes,
        Detail: `${edSummary.qualifyingCount} qualifying demo visit(s)`,
      },
      {
        Metric: 'Theatre Utilization (%)',
        Value: theatreSummary.rate,
        Detail: `${theatreSummary.totalBookedHours}h / ${theatreSummary.totalAvailableHours}h`,
      },
      {
        Metric: 'Equipment Availability (%)',
        Value: equipmentSummary.rate,
        Detail: `${equipmentSummary.availableUnits} / ${equipmentSummary.totalUnits} units`,
      },
    ]);
  };

  return (
    <section aria-label="Reports and analytics">
      <PageHeader
        title="Reports and Analytics"
        description="Operational utilization metrics and charts derived from local demo repositories."
        actions={
          <span className="demo-pill">
            <span className="demo-pill__dot" aria-hidden="true" />
            <span>Demo analytics</span>
          </span>
        }
      />

      <div className="reports-toolbar">
        <div className="reports-filters">
          <div className="patients-filter">
            <label htmlFor="rep-range" className="patients-filter__label">
              Date range
            </label>
            <select
              id="rep-range"
              className="patients-select"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="24h">Last 24 hours (demo)</option>
              <option value="7d">Last 7 days (demo)</option>
              <option value="30d">Last 30 days (demo)</option>
            </select>
          </div>

          <div className="patients-filter">
            <label htmlFor="rep-dept" className="patients-filter__label">
              Bed department
            </label>
            <select
              id="rep-dept"
              className="patients-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="All">All departments</option>
              {BED_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="reports-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleExportCsv}
          >
            <Download size={15} aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.print()}
          >
            <Printer size={15} aria-hidden="true" />
            <span>Print report</span>
          </button>
        </div>
      </div>

      <ResourceSummaryReport
        bedSummary={bedSummary}
        edSummary={edSummary}
        theatreSummary={theatreSummary}
        equipmentSummary={equipmentSummary}
      />

      <div className="reports-grid">
        <BedUtilizationReport summary={bedSummary} />
        <EmergencyFlowReport visits={allVisits} />
        <TheatreUtilizationReport summary={theatreSummary} />
      </div>
    </section>
  );
}

export default ReportsPage;
