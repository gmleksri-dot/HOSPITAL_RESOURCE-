/* ==========================================================================
   MediResource — Emergency Department Demo Repository (Phase 05)
   Administrative demo only — priorities are staff-assigned fictional values.
   ========================================================================== */

const STORAGE_KEY = 'mediresource_emergency_v1';

export const EMERGENCY_PRIORITIES = ['Critical', 'Urgent', 'Normal'];

export const EMERGENCY_STATUSES = [
  'Waiting',
  'In treatment',
  'Admitted',
  'Discharged',
  'Transferred',
];

export const AVAILABLE_DOCTORS = [
  'Unassigned',
  'Dr. Kavita Rao',
  'Dr. Marcus Bennett',
  'Dr. Elena Torres',
  'Dr. Sanjay Iyer',
  'Dr. Grace Lin',
];

export const PRIORITY_RANK = {
  Critical: 0,
  Urgent: 1,
  Normal: 2,
};

const INITIAL_VISITS = [
  {
    id: 'ED-4079',
    patientId: 'PT-1001',
    patientName: 'Aarav Mehta',
    priority: 'Critical',
    arrivalTime: '08:52',
    waitMinutes: 68,
    assignedDoctor: 'Dr. Kavita Rao',
    status: 'In treatment',
  },
  {
    id: 'ED-4081',
    patientId: 'PT-1008',
    patientName: 'Priya Sharma',
    priority: 'Critical',
    arrivalTime: '09:04',
    waitMinutes: 56,
    assignedDoctor: 'Unassigned',
    status: 'Waiting',
  },
  {
    id: 'ED-4082',
    patientId: 'PT-1003',
    patientName: 'Liam Carter',
    priority: 'Urgent',
    arrivalTime: '09:15',
    waitMinutes: 45,
    assignedDoctor: 'Dr. Marcus Bennett',
    status: 'Waiting',
  },
  {
    id: 'ED-4083',
    patientId: 'PT-1004',
    patientName: 'Nadia Hassan',
    priority: 'Urgent',
    arrivalTime: '09:20',
    waitMinutes: 40,
    assignedDoctor: 'Unassigned',
    status: 'Waiting',
  },
  {
    id: 'ED-4085',
    patientId: 'PT-1002',
    patientName: 'Sophia Patel',
    priority: 'Normal',
    arrivalTime: '09:28',
    waitMinutes: 32,
    assignedDoctor: 'Dr. Elena Torres',
    status: 'Waiting',
  },
  {
    id: 'ED-4086',
    patientId: 'PT-1010',
    patientName: 'Hannah Chen',
    priority: 'Normal',
    arrivalTime: '09:35',
    waitMinutes: 25,
    assignedDoctor: 'Dr. Grace Lin',
    status: 'Admitted',
  },
];

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_VISITS));
      return [...INITIAL_VISITS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_VISITS];
  } catch {
    return [...INITIAL_VISITS];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function sortEmergencyVisits(visits) {
  return [...visits].sort((a, b) => {
    const rankDiff =
      (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
    if (rankDiff !== 0) return rankDiff;
    return String(a.arrivalTime).localeCompare(String(b.arrivalTime));
  });
}

export function formatWaitDuration(minutes) {
  const safe = Math.max(0, Number(minutes) || 0);
  if (safe < 60) return `${safe}m`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export const emergencyRepository = {
  getAll() {
    return sortEmergencyVisits(readStorage());
  },

  generateNextId() {
    const records = readStorage();
    const maxNum = records.reduce((max, record) => {
      const match = String(record.id).match(/(\d+)$/);
      const num = match ? Number(match[1]) : 4086;
      return num > max ? num : max;
    }, 4086);
    return `ED-${maxNum + 1}`;
  },

  create(payload) {
    const records = readStorage();
    const newRecord = {
      id: this.generateNextId(),
      patientId: payload.patientId,
      patientName: payload.patientName,
      priority: payload.priority,
      arrivalTime: payload.arrivalTime,
      waitMinutes: Number(payload.waitMinutes) || 0,
      assignedDoctor: payload.assignedDoctor || 'Unassigned',
      status: 'Waiting',
    };
    const updated = [newRecord, ...records];
    writeStorage(updated);
    return newRecord;
  },

  updateDoctor(id, assignedDoctor) {
    const records = readStorage();
    const updated = records.map((record) =>
      record.id === id ? { ...record, assignedDoctor } : record,
    );
    writeStorage(updated);
    return sortEmergencyVisits(updated);
  },

  updateStatus(id, status) {
    const records = readStorage();
    const updated = records.map((record) =>
      record.id === id ? { ...record, status } : record,
    );
    writeStorage(updated);
    return sortEmergencyVisits(updated);
  },

  getStats() {
    const records = readStorage();
    const waiting = records.filter((v) => v.status === 'Waiting');
    return {
      total: records.length,
      waiting: waiting.length,
      criticalWaiting: waiting.filter((v) => v.priority === 'Critical').length,
      urgentWaiting: waiting.filter((v) => v.priority === 'Urgent').length,
      normalWaiting: waiting.filter((v) => v.priority === 'Normal').length,
      inTreatment: records.filter((v) => v.status === 'In treatment').length,
      criticalTotal: records.filter((v) => v.priority === 'Critical').length,
    };
  },
};
