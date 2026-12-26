/* ==========================================================================
   MediResource — Operation Theatre Demo Repository (Phase 08)
   Persisted in localStorage. Equipment readiness is an administrative flag.
   ========================================================================== */

const STORAGE_KEY = 'mediresource_theatres_v1';

export const THEATRE_TYPES = [
  'General',
  'Cardiac',
  'Orthopedic',
  'Trauma',
  'Neurology',
  'Vascular',
];

export const THEATRE_STATUSES = [
  'Available',
  'Booked',
  'In surgery',
  'Cleaning',
  'Maintenance',
];

export const EQUIPMENT_FLAGS = ['Ready', 'Pending check', 'Service needed'];

const INITIAL_THEATRES = [
  {
    id: 'OT-01',
    name: 'Theatre 1 — General',
    type: 'General',
    status: 'Available',
    equipmentReady: 'Ready',
    nextSurgery: 'SRG-2107 · 11:15',
    assignedStaff: 'Dr. Grace Lin',
    activeSurgery: false,
    bookings: [
      { id: 'SRG-2107', time: '11:15', label: 'Scheduled procedure slot' },
      { id: 'SRG-2115', time: '15:00', label: 'Afternoon demo booking' },
    ],
  },
  {
    id: 'OT-02',
    name: 'Theatre 2 — Cardiac',
    type: 'Cardiac',
    status: 'In surgery',
    equipmentReady: 'Ready',
    nextSurgery: 'SRG-2104 · 10:00 (Active)',
    assignedStaff: 'Dr. Marcus Bennett',
    activeSurgery: true,
    bookings: [
      { id: 'SRG-2104', time: '10:00', label: 'Active demo surgery' },
      { id: 'SRG-2118', time: '16:30', label: 'Post-turnover slot' },
    ],
  },
  {
    id: 'OT-03',
    name: 'Theatre 3 — Orthopedic',
    type: 'Orthopedic',
    status: 'Booked',
    equipmentReady: 'Ready',
    nextSurgery: 'SRG-2109 · 12:30',
    assignedStaff: 'Dr. Elena Torres',
    activeSurgery: false,
    bookings: [
      { id: 'SRG-2109', time: '12:30', label: 'Upcoming booked slot' },
    ],
  },
  {
    id: 'OT-04',
    name: 'Theatre 4 — Trauma',
    type: 'Trauma',
    status: 'Cleaning',
    equipmentReady: 'Pending check',
    nextSurgery: 'Turnover in progress',
    assignedStaff: 'Dr. Thomas Wright',
    activeSurgery: false,
    bookings: [],
  },
  {
    id: 'OT-05',
    name: 'Theatre 5 — Neurology',
    type: 'Neurology',
    status: 'Available',
    equipmentReady: 'Ready',
    nextSurgery: 'SRG-2112 · 14:00',
    assignedStaff: 'Dr. Sanjay Iyer',
    activeSurgery: false,
    bookings: [
      { id: 'SRG-2112', time: '14:00', label: 'Afternoon scheduled slot' },
    ],
  },
  {
    id: 'OT-06',
    name: 'Theatre 6 — Vascular',
    type: 'Vascular',
    status: 'Maintenance',
    equipmentReady: 'Service needed',
    nextSurgery: 'Offline — HVAC inspection',
    assignedStaff: 'Unassigned',
    activeSurgery: false,
    bookings: [],
  },
];

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_THEATRES));
      return [...INITIAL_THEATRES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_THEATRES];
  } catch {
    return [...INITIAL_THEATRES];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export const theatreRepository = {
  getAll() {
    return readStorage();
  },

  generateNextId() {
    const records = readStorage();
    const maxNum = records.reduce((max, record) => {
      const match = String(record.id).match(/(\d+)$/);
      const num = match ? Number(match[1]) : 6;
      return num > max ? num : max;
    }, 6);
    return `OT-${String(maxNum + 1).padStart(2, '0')}`;
  },

  create(payload) {
    const records = readStorage();
    const newRecord = {
      id: this.generateNextId(),
      name: payload.name.trim(),
      type: payload.type,
      status: payload.status,
      equipmentReady: payload.equipmentReady,
      nextSurgery: payload.nextSurgery.trim() || 'No scheduled surgery',
      assignedStaff: payload.assignedStaff || 'Unassigned',
      activeSurgery: payload.status === 'In surgery',
      bookings: [],
    };
    const updated = [...records, newRecord];
    writeStorage(updated);
    return { ok: true, theatres: updated };
  },

  update(id, payload) {
    const records = readStorage();
    const current = records.find((t) => t.id === id);
    if (
      current &&
      current.activeSurgery &&
      payload.status === 'Available'
    ) {
      return {
        ok: false,
        error: `${current.name} has an active demo surgery and cannot be marked Available until completed.`,
      };
    }

    const updated = records.map((t) =>
      t.id === id
        ? {
            ...t,
            name: payload.name.trim(),
            type: payload.type,
            status: payload.status,
            equipmentReady: payload.equipmentReady,
            nextSurgery: payload.nextSurgery.trim() || 'No scheduled surgery',
            assignedStaff: payload.assignedStaff || 'Unassigned',
            activeSurgery:
              payload.status === 'In surgery'
                ? true
                : payload.status === 'Cleaning' || payload.status === 'Maintenance'
                  ? false
                  : t.activeSurgery,
          }
        : t,
    );
    writeStorage(updated);
    return { ok: true, theatres: updated };
  },

  updateStatus(id, nextStatus) {
    const records = readStorage();
    const current = records.find((t) => t.id === id);
    if (current && current.activeSurgery && nextStatus === 'Available') {
      return {
        ok: false,
        error: `${current.name} has an active demo surgery and cannot be marked Available.`,
      };
    }
    const updated = records.map((t) =>
      t.id === id
        ? {
            ...t,
            status: nextStatus,
            activeSurgery: nextStatus === 'In surgery',
          }
        : t,
    );
    writeStorage(updated);
    return { ok: true, theatres: updated };
  },

  getStats() {
    const records = readStorage();
    const total = records.length;
    const available = records.filter((t) => t.status === 'Available').length;
    const booked = records.filter((t) => t.status === 'Booked').length;
    const inSurgery = records.filter((t) => t.status === 'In surgery').length;
    const cleaning = records.filter((t) => t.status === 'Cleaning').length;
    const maintenance = records.filter((t) => t.status === 'Maintenance').length;
    const utilization =
      total > 0 ? Math.round(((inSurgery + booked) / total) * 100) : 0;

    return {
      total,
      available,
      booked,
      inSurgery,
      cleaning,
      maintenance,
      utilization,
    };
  },
};
