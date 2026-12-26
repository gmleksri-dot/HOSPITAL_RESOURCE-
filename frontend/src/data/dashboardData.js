/* ==========================================================================
   MediResource — Centralized Fictional Demo Data (Phase 03)
   All values are static fictional samples for UI demonstration only.
   ========================================================================== */

export const DASHBOARD_STATS = [
  {
    id: 'patients',
    label: 'Registered patients',
    value: '128',
    detail: 'Active inpatient & ED census',
    accent: 'primary',
    iconKey: 'patients',
  },
  {
    id: 'emergency',
    label: 'Emergency waiting',
    value: '8',
    detail: '2 critical · 3 urgent · 3 normal',
    accent: 'danger',
    iconKey: 'emergency',
  },
  {
    id: 'beds',
    label: 'Available beds',
    value: '24 of 80',
    detail: '65% occupied · 4 in maintenance',
    accent: 'secondary',
    iconKey: 'beds',
  },
  {
    id: 'theatres',
    label: 'Available theatres',
    value: '3 of 6',
    detail: '1 in surgery · 1 cleaning · 1 maintenance',
    accent: 'info',
    iconKey: 'theatres',
  },
];

export const BED_OCCUPANCY = {
  occupied: 52,
  available: 24,
  maintenance: 4,
  total: 80,
};

const PRIORITY_RANK = {
  Critical: 0,
  Urgent: 1,
  Normal: 2,
};

const RAW_EMERGENCY_QUEUE = [
  {
    id: 'ED-4082',
    priority: 'Urgent',
    arrival: '09:15',
    status: 'Awaiting bay',
  },
  {
    id: 'ED-4079',
    priority: 'Critical',
    arrival: '08:52',
    status: 'In triage',
  },
  {
    id: 'ED-4085',
    priority: 'Normal',
    arrival: '09:28',
    status: 'Waiting',
  },
  {
    id: 'ED-4081',
    priority: 'Critical',
    arrival: '09:04',
    status: 'Assigned',
  },
  {
    id: 'ED-4083',
    priority: 'Urgent',
    arrival: '09:20',
    status: 'Waiting',
  },
];

export const EMERGENCY_QUEUE = [...RAW_EMERGENCY_QUEUE].sort((a, b) => {
  const rankDiff =
    (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
  if (rankDiff !== 0) return rankDiff;
  return a.arrival.localeCompare(b.arrival);
});

export const THEATRE_STATUSES = [
  {
    id: 'ot-1',
    name: 'Theatre 1 — General',
    status: 'Available',
    note: 'Ready for assignment',
  },
  {
    id: 'ot-2',
    name: 'Theatre 2 — Cardiac',
    status: 'In surgery',
    note: 'Scheduled completion 11:30',
  },
  {
    id: 'ot-3',
    name: 'Theatre 3 — Orthopedic',
    status: 'Available',
    note: 'Sterile & checked',
  },
  {
    id: 'ot-4',
    name: 'Theatre 4 — Trauma',
    status: 'Cleaning',
    note: 'Turnover in progress',
  },
  {
    id: 'ot-5',
    name: 'Theatre 5 — Neurology',
    status: 'Available',
    note: 'Ready for assignment',
  },
  {
    id: 'ot-6',
    name: 'Theatre 6 — Vascular',
    status: 'Maintenance',
    note: 'HVAC inspection scheduled',
  },
];

export const UPCOMING_SURGERIES = [
  {
    id: 'SRG-2104',
    theatre: 'Theatre 2',
    scheduledTime: '10:00',
    status: 'In progress',
  },
  {
    id: 'SRG-2107',
    theatre: 'Theatre 1',
    scheduledTime: '11:15',
    status: 'Scheduled',
  },
  {
    id: 'SRG-2109',
    theatre: 'Theatre 3',
    scheduledTime: '12:30',
    status: 'Preparing',
  },
  {
    id: 'SRG-2112',
    theatre: 'Theatre 5',
    scheduledTime: '14:00',
    status: 'Scheduled',
  },
];

export const RESOURCE_ALERTS = [
  {
    id: 'alt-1',
    severity: 'warning',
    title: 'Low bed availability — Ward B',
    description: 'Only 3 general inpatient beds remain unassigned in demo inventory.',
    time: '09:32',
  },
  {
    id: 'alt-2',
    severity: 'info',
    title: 'Theatre 4 cleaning turnaround',
    description: 'Sanitization cycle is underway following the previous procedure slot.',
    time: '09:18',
  },
  {
    id: 'alt-3',
    severity: 'danger',
    title: 'Theatre 6 offline for maintenance',
    description: 'Scheduled HVAC and lighting inspection marked in demo calendar.',
    time: '08:45',
  },
  {
    id: 'alt-4',
    severity: 'info',
    title: 'Emergency intake queue steady',
    description: '8 fictional waiting cases tracked across triage and acute bays.',
    time: '08:30',
  },
];
