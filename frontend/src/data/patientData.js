/* ==========================================================================
   MediResource — Fictional Patient Demo Data & Repository (Phase 04)
   Persisted in localStorage through a small repository abstraction so it
   can be swapped for an HTTP API in a later phase.
   Contains only fictional non-sensitive demo records.
   ========================================================================== */

const STORAGE_KEY = 'mediresource_patients_v1';

export const PATIENT_GENDERS = ['Female', 'Male', 'Other'];

export const PATIENT_DEPARTMENTS = [
  'Emergency',
  'General Medicine',
  'Cardiology',
  'Orthopedics',
  'Neurology',
  'Pediatrics',
  'Surgery',
];

export const PATIENT_STATUSES = [
  'Registered',
  'Admitted',
  'Under observation',
  'Discharged',
];

const INITIAL_PATIENTS = [
  {
    id: 'PT-1001',
    fullName: 'Aarav Mehta',
    age: 34,
    gender: 'Male',
    contactNumber: '555-0101',
    department: 'Emergency',
    registrationDate: '2026-12-20',
    status: 'Admitted',
  },
  {
    id: 'PT-1002',
    fullName: 'Sophia Patel',
    age: 29,
    gender: 'Female',
    contactNumber: '555-0102',
    department: 'General Medicine',
    registrationDate: '2026-12-20',
    status: 'Registered',
  },
  {
    id: 'PT-1003',
    fullName: 'Liam Carter',
    age: 52,
    gender: 'Male',
    contactNumber: '555-0103',
    department: 'Cardiology',
    registrationDate: '2026-12-21',
    status: 'Under observation',
  },
  {
    id: 'PT-1004',
    fullName: 'Nadia Hassan',
    age: 41,
    gender: 'Female',
    contactNumber: '555-0104',
    department: 'Orthopedics',
    registrationDate: '2026-12-21',
    status: 'Admitted',
  },
  {
    id: 'PT-1005',
    fullName: 'Daniel Kim',
    age: 63,
    gender: 'Male',
    contactNumber: '555-0105',
    department: 'Neurology',
    registrationDate: '2026-12-22',
    status: 'Discharged',
  },
  {
    id: 'PT-1006',
    fullName: 'Maya Nair',
    age: 27,
    gender: 'Female',
    contactNumber: '555-0106',
    department: 'Pediatrics',
    registrationDate: '2026-12-22',
    status: 'Registered',
  },
  {
    id: 'PT-1007',
    fullName: 'Owen Brooks',
    age: 48,
    gender: 'Male',
    contactNumber: '555-0107',
    department: 'Surgery',
    registrationDate: '2026-12-23',
    status: 'Admitted',
  },
  {
    id: 'PT-1008',
    fullName: 'Priya Sharma',
    age: 36,
    gender: 'Female',
    contactNumber: '555-0108',
    department: 'Emergency',
    registrationDate: '2026-12-23',
    status: 'Under observation',
  },
  {
    id: 'PT-1009',
    fullName: 'Lucas Fernandez',
    age: 58,
    gender: 'Male',
    contactNumber: '555-0109',
    department: 'Cardiology',
    registrationDate: '2026-12-24',
    status: 'Discharged',
  },
  {
    id: 'PT-1010',
    fullName: 'Hannah Chen',
    age: 31,
    gender: 'Female',
    contactNumber: '555-0110',
    department: 'General Medicine',
    registrationDate: '2026-12-24',
    status: 'Registered',
  },
];

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PATIENTS));
      return [...INITIAL_PATIENTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_PATIENTS];
  } catch {
    return [...INITIAL_PATIENTS];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota / privacy mode errors in demo environment
  }
}

export const patientRepository = {
  getAll() {
    return readStorage();
  },

  getById(id) {
    return readStorage().find((p) => p.id === id) || null;
  },

  generateNextId() {
    const records = readStorage();
    const maxNum = records.reduce((max, record) => {
      const match = String(record.id).match(/(\d+)$/);
      const num = match ? Number(match[1]) : 1000;
      return num > max ? num : max;
    }, 1000);
    return `PT-${maxNum + 1}`;
  },

  create(payload) {
    const records = readStorage();
    const newRecord = {
      id: this.generateNextId(),
      fullName: payload.fullName.trim(),
      age: Number(payload.age),
      gender: payload.gender,
      contactNumber: payload.contactNumber.trim(),
      department: payload.department,
      registrationDate: payload.registrationDate,
      status: payload.status,
    };
    const updated = [newRecord, ...records];
    writeStorage(updated);
    return newRecord;
  },

  update(id, payload) {
    const records = readStorage();
    const updated = records.map((record) =>
      record.id === id
        ? {
            ...record,
            fullName: payload.fullName.trim(),
            age: Number(payload.age),
            gender: payload.gender,
            contactNumber: payload.contactNumber.trim(),
            department: payload.department,
            registrationDate: payload.registrationDate,
            status: payload.status,
          }
        : record,
    );
    writeStorage(updated);
    return updated.find((record) => record.id === id) || null;
  },

  getStats() {
    const records = readStorage();
    return {
      total: records.length,
      admitted: records.filter((p) => p.status === 'Admitted').length,
      observation: records.filter((p) => p.status === 'Under observation').length,
      registered: records.filter((p) => p.status === 'Registered').length,
      discharged: records.filter((p) => p.status === 'Discharged').length,
    };
  },
};
