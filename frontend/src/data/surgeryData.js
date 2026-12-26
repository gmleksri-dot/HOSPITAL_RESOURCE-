/* ==========================================================================
   MediResource — Surgery Scheduling Demo Repository (Phase 09)
   Persisted in localStorage with pure conflict detection.
   ========================================================================== */

import { detectScheduleConflicts } from '../utils/schedulingUtils.js';

const STORAGE_KEY = 'mediresource_surgeries_v1';

export const SURGERY_STATUSES = [
  'Scheduled',
  'Preparing',
  'In progress',
  'Completed',
  'Cancelled',
];

export const DEMO_EQUIPMENT_CATALOG = [
  { name: 'Anesthesia Workstation', quantity: 4 },
  { name: 'Ventilator', quantity: 3 },
  { name: 'Laparoscopy Tower', quantity: 2 },
  { name: 'Defibrillator', quantity: 3 },
  { name: 'C-Arm Imaging', quantity: 1 },
  { name: 'Surgical Microscope', quantity: 1 },
];

const INITIAL_SURGERIES = [
  {
    id: 'SRG-2104',
    patientId: 'PT-1003',
    patientName: 'Liam Carter',
    surgeryType: 'Cardiac Bypass (Demo)',
    surgeon: 'Dr. Marcus Bennett',
    theatre: 'Theatre 2 — Cardiac',
    startTime: '2026-12-26T09:00',
    endTime: '2026-12-26T11:30',
    requiredEquipment: ['Anesthesia Workstation', 'Ventilator', 'Defibrillator'],
    status: 'In progress',
  },
  {
    id: 'SRG-2107',
    patientId: 'PT-1007',
    patientName: 'Owen Brooks',
    surgeryType: 'Laparoscopic Procedure (Demo)',
    surgeon: 'Dr. Grace Lin',
    theatre: 'Theatre 1 — General',
    startTime: '2026-12-26T11:00',
    endTime: '2026-12-26T12:30',
    requiredEquipment: ['Anesthesia Workstation', 'Laparoscopy Tower'],
    status: 'Scheduled',
  },
  {
    id: 'SRG-2109',
    patientId: 'PT-1004',
    patientName: 'Nadia Hassan',
    surgeryType: 'Orthopedic Fixation (Demo)',
    surgeon: 'Dr. Elena Torres',
    theatre: 'Theatre 3 — Orthopedic',
    startTime: '2026-12-26T12:30',
    endTime: '2026-12-26T14:30',
    requiredEquipment: ['Anesthesia Workstation', 'C-Arm Imaging'],
    status: 'Preparing',
  },
  {
    id: 'SRG-2112',
    patientId: 'PT-1005',
    patientName: 'Daniel Kim',
    surgeryType: 'Neurosurgical Review (Demo)',
    surgeon: 'Dr. Sanjay Iyer',
    theatre: 'Theatre 5 — Neurology',
    startTime: '2026-12-26T14:00',
    endTime: '2026-12-26T16:00',
    requiredEquipment: ['Anesthesia Workstation', 'Surgical Microscope'],
    status: 'Scheduled',
  },
];

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SURGERIES));
      return [...INITIAL_SURGERIES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_SURGERIES];
  } catch {
    return [...INITIAL_SURGERIES];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export const surgeryRepository = {
  getAll() {
    return [...readStorage()].sort((a, b) =>
      String(a.startTime).localeCompare(String(b.startTime)),
    );
  },

  generateNextId() {
    const records = readStorage();
    const maxNum = records.reduce((max, record) => {
      const match = String(record.id).match(/(\d+)$/);
      const num = match ? Number(match[1]) : 2112;
      return num > max ? num : max;
    }, 2112);
    return `SRG-${maxNum + 1}`;
  },

  save(payload, editingId = null) {
    const records = readStorage();
    const candidate = { ...payload, id: editingId || undefined };
    const conflicts = detectScheduleConflicts(
      candidate,
      records,
      DEMO_EQUIPMENT_CATALOG,
    );

    if (conflicts.length > 0 && payload.status !== 'Cancelled') {
      return { ok: false, conflicts };
    }

    let updated;
    if (editingId) {
      updated = records.map((r) =>
        r.id === editingId ? { ...r, ...payload, id: editingId } : r,
      );
    } else {
      updated = [
        ...records,
        {
          ...payload,
          id: this.generateNextId(),
        },
      ];
    }

    writeStorage(updated);
    return { ok: true, surgeries: this.getAll() };
  },

  cancel(id) {
    const records = readStorage();
    const updated = records.map((r) =>
      r.id === id ? { ...r, status: 'Cancelled' } : r,
    );
    writeStorage(updated);
    return this.getAll();
  },
};
