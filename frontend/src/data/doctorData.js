/* ==========================================================================
   MediResource — Doctor & Staff Resource Repository (Phase 07)
   Fictional profiles persisted in localStorage with duplicate active
   assignment prevention.
   ========================================================================== */

const STORAGE_KEY = 'mediresource_doctors_v1';

export const DOCTOR_STATUSES = ['Available', 'On duty', 'In surgery', 'Off duty'];

export const DOCTOR_SHIFTS = ['Morning', 'Evening', 'Night', 'On-call'];

export const DOCTOR_DEPARTMENTS = [
  'Emergency',
  'Cardiology',
  'Orthopedics',
  'Neurology',
  'General Surgery',
  'Pediatrics',
  'Anesthesiology',
];

const INITIAL_DOCTORS = [
  {
    id: 'DR-201',
    name: 'Dr. Kavita Rao',
    specialization: 'Emergency Medicine',
    department: 'Emergency',
    shift: 'Morning',
    status: 'On duty',
    currentAssignment: 'ED Bay ED-01',
  },
  {
    id: 'DR-202',
    name: 'Dr. Marcus Bennett',
    specialization: 'Cardiothoracic Surgery',
    department: 'Cardiology',
    shift: 'Morning',
    status: 'In surgery',
    currentAssignment: 'Theatre 2',
  },
  {
    id: 'DR-203',
    name: 'Dr. Elena Torres',
    specialization: 'Orthopedic Surgery',
    department: 'Orthopedics',
    shift: 'Morning',
    status: 'Available',
    currentAssignment: '',
  },
  {
    id: 'DR-204',
    name: 'Dr. Sanjay Iyer',
    specialization: 'Neurology',
    department: 'Neurology',
    shift: 'Evening',
    status: 'Available',
    currentAssignment: '',
  },
  {
    id: 'DR-205',
    name: 'Dr. Grace Lin',
    specialization: 'General Surgery',
    department: 'General Surgery',
    shift: 'Morning',
    status: 'On duty',
    currentAssignment: 'Ward B Rounds',
  },
  {
    id: 'DR-206',
    name: 'Dr. David Okafor',
    specialization: 'Anesthesiology',
    department: 'Anesthesiology',
    shift: 'On-call',
    status: 'Available',
    currentAssignment: '',
  },
  {
    id: 'DR-207',
    name: 'Dr. Amira Al-Mansoor',
    specialization: 'Pediatrics',
    department: 'Pediatrics',
    shift: 'Night',
    status: 'Off duty',
    currentAssignment: '',
  },
  {
    id: 'DR-208',
    name: 'Dr. Thomas Wright',
    specialization: 'Trauma Surgery',
    department: 'Emergency',
    shift: 'Evening',
    status: 'Available',
    currentAssignment: '',
  },
];

export function getDoctorInitials(name = '') {
  const cleaned = String(name).replace(/^Dr\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DOCTORS));
      return [...INITIAL_DOCTORS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_DOCTORS];
  } catch {
    return [...INITIAL_DOCTORS];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export const doctorRepository = {
  getAll() {
    return readStorage();
  },

  generateNextId() {
    const records = readStorage();
    const maxNum = records.reduce((max, record) => {
      const match = String(record.id).match(/(\d+)$/);
      const num = match ? Number(match[1]) : 208;
      return num > max ? num : max;
    }, 208);
    return `DR-${maxNum + 1}`;
  },

  create(payload) {
    const records = readStorage();
    const assignment = (payload.currentAssignment || '').trim();
    if (assignment) {
      const dup = records.find(
        (d) =>
          d.status !== 'Off duty' &&
          d.currentAssignment &&
          d.currentAssignment.toLowerCase() === assignment.toLowerCase(),
      );
      if (dup) {
        return {
          ok: false,
          error: `"${assignment}" is already assigned to ${dup.name} (${dup.id}).`,
        };
      }
    }

    const newRecord = {
      id: this.generateNextId(),
      name: payload.name.trim(),
      specialization: payload.specialization.trim(),
      department: payload.department,
      shift: payload.shift,
      status: payload.status,
      currentAssignment: assignment,
    };
    const updated = [newRecord, ...records];
    writeStorage(updated);
    return { ok: true, doctors: updated };
  },

  update(id, payload) {
    const records = readStorage();
    const assignment = (payload.currentAssignment || '').trim();
    if (assignment) {
      const dup = records.find(
        (d) =>
          d.id !== id &&
          d.status !== 'Off duty' &&
          d.currentAssignment &&
          d.currentAssignment.toLowerCase() === assignment.toLowerCase(),
      );
      if (dup) {
        return {
          ok: false,
          error: `"${assignment}" is already assigned to ${dup.name} (${dup.id}).`,
        };
      }
    }

    const updated = records.map((record) =>
      record.id === id
        ? {
            ...record,
            name: payload.name.trim(),
            specialization: payload.specialization.trim(),
            department: payload.department,
            shift: payload.shift,
            status: payload.status,
            currentAssignment: assignment,
          }
        : record,
    );
    writeStorage(updated);
    return { ok: true, doctors: updated };
  },

  getStats() {
    const records = readStorage();
    return {
      total: records.length,
      available: records.filter((d) => d.status === 'Available').length,
      onDuty: records.filter((d) => d.status === 'On duty').length,
      inSurgery: records.filter((d) => d.status === 'In surgery').length,
      offDuty: records.filter((d) => d.status === 'Off duty').length,
    };
  },
};
