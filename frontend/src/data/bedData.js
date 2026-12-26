/* ==========================================================================
   MediResource — Bed Management Demo Repository (Phase 06)
   Persisted in localStorage with duplicate active allocation prevention.
   ========================================================================== */

const STORAGE_KEY = 'mediresource_beds_v1';

export const BED_STATUSES = [
  'Available',
  'Occupied',
  'Reserved',
  'Maintenance',
];

export const BED_DEPARTMENTS = [
  'Emergency',
  'ICU',
  'General Ward',
  'Surgical',
  'Pediatrics',
];

export const BED_TYPES = ['Standard', 'ICU', 'Acute Bay', 'Recovery'];

const INITIAL_BEDS = [
  { id: 'BED-101', bedNumber: 'ED-01', department: 'Emergency', bedType: 'Acute Bay', status: 'Occupied', assignedPatientId: 'PT-1001', assignedPatientName: 'Aarav Mehta' },
  { id: 'BED-102', bedNumber: 'ED-02', department: 'Emergency', bedType: 'Acute Bay', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-103', bedNumber: 'ED-03', department: 'Emergency', bedType: 'Acute Bay', status: 'Reserved', assignedPatientId: 'PT-1008', assignedPatientName: 'Priya Sharma' },
  { id: 'BED-104', bedNumber: 'ED-04', department: 'Emergency', bedType: 'Acute Bay', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-201', bedNumber: 'ICU-01', department: 'ICU', bedType: 'ICU', status: 'Occupied', assignedPatientId: 'PT-1003', assignedPatientName: 'Liam Carter' },
  { id: 'BED-202', bedNumber: 'ICU-02', department: 'ICU', bedType: 'ICU', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-203', bedNumber: 'ICU-03', department: 'ICU', bedType: 'ICU', status: 'Maintenance', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-204', bedNumber: 'ICU-04', department: 'ICU', bedType: 'ICU', status: 'Occupied', assignedPatientId: 'PT-1004', assignedPatientName: 'Nadia Hassan' },
  { id: 'BED-301', bedNumber: 'GW-101', department: 'General Ward', bedType: 'Standard', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-302', bedNumber: 'GW-102', department: 'General Ward', bedType: 'Standard', status: 'Occupied', assignedPatientId: 'PT-1007', assignedPatientName: 'Owen Brooks' },
  { id: 'BED-303', bedNumber: 'GW-103', department: 'General Ward', bedType: 'Standard', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-304', bedNumber: 'GW-104', department: 'General Ward', bedType: 'Standard', status: 'Reserved', assignedPatientId: 'PT-1002', assignedPatientName: 'Sophia Patel' },
  { id: 'BED-401', bedNumber: 'SR-01', department: 'Surgical', bedType: 'Recovery', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-402', bedNumber: 'SR-02', department: 'Surgical', bedType: 'Recovery', status: 'Occupied', assignedPatientId: 'PT-1010', assignedPatientName: 'Hannah Chen' },
  { id: 'BED-501', bedNumber: 'PD-01', department: 'Pediatrics', bedType: 'Standard', status: 'Available', assignedPatientId: null, assignedPatientName: null },
  { id: 'BED-502', bedNumber: 'PD-02', department: 'Pediatrics', bedType: 'Standard', status: 'Maintenance', assignedPatientId: null, assignedPatientName: null },
];

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_BEDS));
      return [...INITIAL_BEDS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_BEDS];
  } catch {
    return [...INITIAL_BEDS];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export const bedRepository = {
  getAll() {
    return readStorage();
  },

  getActivePatientIds() {
    const records = readStorage();
    return new Set(
      records
        .filter(
          (b) =>
            (b.status === 'Occupied' || b.status === 'Reserved') &&
            b.assignedPatientId,
        )
        .map((b) => b.assignedPatientId),
    );
  },

  allocate(bedId, patient, status = 'Occupied') {
    const records = readStorage();
    const duplicate = records.find(
      (b) =>
        b.id !== bedId &&
        (b.status === 'Occupied' || b.status === 'Reserved') &&
        b.assignedPatientId === patient.id,
    );
    if (duplicate) {
      return {
        ok: false,
        error: `${patient.fullName} (${patient.id}) is already assigned to bed ${duplicate.bedNumber}. Release that bed first.`,
      };
    }

    const updated = records.map((bed) =>
      bed.id === bedId
        ? {
            ...bed,
            status,
            assignedPatientId: patient.id,
            assignedPatientName: patient.fullName,
          }
        : bed,
    );
    writeStorage(updated);
    return { ok: true, beds: updated };
  },

  release(bedId) {
    const records = readStorage();
    const updated = records.map((bed) =>
      bed.id === bedId
        ? {
            ...bed,
            status: 'Available',
            assignedPatientId: null,
            assignedPatientName: null,
          }
        : bed,
    );
    writeStorage(updated);
    return updated;
  },

  toggleMaintenance(bedId) {
    const records = readStorage();
    const updated = records.map((bed) => {
      if (bed.id !== bedId) return bed;
      if (bed.status === 'Maintenance') {
        return { ...bed, status: 'Available' };
      }
      return {
        ...bed,
        status: 'Maintenance',
        assignedPatientId: null,
        assignedPatientName: null,
      };
    });
    writeStorage(updated);
    return updated;
  },

  getStats() {
    const records = readStorage();
    const total = records.length;
    const available = records.filter((b) => b.status === 'Available').length;
    const occupied = records.filter((b) => b.status === 'Occupied').length;
    const reserved = records.filter((b) => b.status === 'Reserved').length;
    const maintenance = records.filter((b) => b.status === 'Maintenance').length;
    const occupancyRate =
      total > 0 ? Math.round(((occupied + reserved) / total) * 100) : 0;

    return {
      total,
      available,
      occupied,
      reserved,
      maintenance,
      occupancyRate,
    };
  },
};
