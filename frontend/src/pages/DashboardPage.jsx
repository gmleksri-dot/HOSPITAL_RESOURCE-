import PageHeader from '../components/layout/PageHeader.jsx';
import ResourceOverview from '../components/dashboard/ResourceOverview.jsx';
import BedOccupancyChart from '../components/dashboard/BedOccupancyChart.jsx';
import EmergencyQueuePreview from '../components/dashboard/EmergencyQueuePreview.jsx';
import TheatreStatus from '../components/dashboard/TheatreStatus.jsx';
import SurgerySchedulePreview from '../components/dashboard/SurgerySchedulePreview.jsx';
import ResourceAlerts from '../components/dashboard/ResourceAlerts.jsx';
import '../styles/dashboard.css';

function DashboardPage() {
  return (
    <section aria-label="Hospital resource dashboard">
      <PageHeader
        title="Hospital overview"
        description="Monitor emergency flow, surgical operations and resource availability."
        actions={
          <span className="demo-pill" title="Values shown are fictional demo records">
            <span className="demo-pill__dot" aria-hidden="true" />
            <span>Demo data</span>
          </span>
        }
      />

      <ResourceOverview />

      <div className="dashboard-grid">
        <BedOccupancyChart />
        <EmergencyQueuePreview />
        <TheatreStatus />
        <SurgerySchedulePreview />
        <ResourceAlerts />
      </div>
    </section>
  );
}

export default DashboardPage;
