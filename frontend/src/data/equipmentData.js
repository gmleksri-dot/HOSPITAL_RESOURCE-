/* ==========================================================================
   MediResource — Equipment Inventory Demo Repository (Phase 10)
   Persisted in localStorage with overlap-aware reservation validation.
   ========================================================================== */

import { hasTimeOverlap, isValidTimeRange } from '../utils/schedulingUtils.js';

const STORAGE_KEY = 'mediresource_equipment_v1';

export const EQUIPMENT_CATEGORIES = [
  'Monitoring',
  'Imaging',
  'Surgical instruments',
  'Anaesthesia',
  'General equipment',
];

const INITIAL_EQUIPMENT = [
  {
    id: 'EQ-301',
    name: 'Anesthesia Workstation',
    category: 'Anaesthesia',
    totalQuantity: 4,
    maintenanceQuantity: 0,
    reservations: [
      {
        id: 'RES-101',
        surgeryId: 'SRG-2104',
        quantity: 1,
        startTime: '2026-12-26T09:00',
        endTime: '2026-12-26T11:30',
      },
      {
        id: 'RES-102',
        surgeryId: 'SRG-2107',
        quantity: 1,
        startTime: '2026-12-26T11:00',
        endTime: '2026-12-26T12:30',
      },
    ],
  },
  {
    id: 'EQ-302',
    name: 'Ventilator',
    category: 'Monitoring',
    totalQuantity: 3,
    maintenanceQuantity: 1,
    reservations: [
      {
        id: 'RES-103',
        surgeryId: 'SRG-2104',
        quantity: 1,
        startTime: '2026-12-26T09:00',
        endTime: '2026-12-26T11:30',
      },
    ],
  },
  {
    id: 'EQ-303',
    name: 'C-Arm Imaging',
    category: 'Imaging',
    totalQuantity: 1,
    maintenanceQuantity: 0,
    reservations: [
      {
        id: 'RES-104',
        surgeryId: 'SRG-2109',
        quantity: 1,
        startTime: '2026-12-26T12:30',
        endTime: '2026-12-26T14:30',
      },
    ],
  },
  {
    id: 'EQ-304',
    name: 'Laparoscopy Tower',
    category: 'Surgical instruments',
    totalQuantity: 2,
    maintenanceQuantity: 0,
    reservations: [
      {
        id: 'RES-105',
        surgeryId: 'SRG-2107',
        quantity: 1,
        startTime: '2026-12-26T11:00',
        endTime: '2026-12-26T12:30',
      },
    ],
  },
  {
    id: 'EQ-305',
    name: 'Defibrillator',
    category: 'Monitoring',
    totalQuantity: 3,
    maintenanceQuantity: 0,
    reservations: [],
  },
  {
    id: 'EQ-306',
    name: 'Surgical Microscope',
    category: 'Imaging',
    totalQuantity: 1,
    maintenanceQuantity: 0,
    reservations: [
      {
        id: 'RES-106',
        surgeryId: 'SRG-2112',
        quantity: 1,
        startTime: '2026-12-26T14:00',
        endTime: '2026-12-26T16:00',
      },
    ],
  },
];

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_EQUIPMENT));
      return [...INITIAL_EQUIPMENT];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_EQUIPMENT];
  } catch {
    return [...INITIAL_EQUIPMENT];
  }
}

function writeStorage(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAvailableUnits(item) {
  const reserved = (item.reservations || []).reduce(
    (sum, r) => sum + (Number(r.quantity) || 0),
    0,
  );
  return Math.max(0, item.totalQuantity - item.maintenanceQuantity - reserved);
}

export const equipmentRepository = {
  getAll() {
    return readStorage();
  },

  generateNextId() {
    const records = readStorage();
    const maxNum = records.reduce((max, record) => {
      const match = String(record.id).match(/(\d+)$/);
      const num = match ? Number(match[1]) : 306;
      return num > max ? num : max;
    }, 306);
    return `EQ-${maxNum + 1}`;
  },

  save(payload, editingId = null) {
    const records = readStorage();
    const total = Number(payload.totalQuantity);
    const maintenance = Number(payload.maintenanceQuantity);
    if (maintenance > total) {
      return {
        ok: false,
        error: 'Maintenance quantity cannot exceed total quantity.',
      };
    }

    let updated;
    if (editingId) {
      updated = records.map((item) =>
        item.id === editingId
          ? {
              ...item,
              name: payload.name.trim(),
              category: payload.category,
              totalQuantity: total,
              maintenanceQuantity: maintenance,
            }
          : item,
      );
    } else {
      updated = [
        ...records,
        {
          id: this.generateNextId(),
          name: payload.name.trim(),
          category: payload.category,
          totalQuantity: total,
          maintenanceQuantity: maintenance,
          reservations: [],
        },
      ];
    }

    writeStorage(updated);
    return { ok: true, equipment: updated };
  },

  reserve(equipmentId, { surgeryId, quantity, startTime, endTime }) {
    const records = readStorage();
    const item = records.find((e) => e.id === equipmentId);
    if (!item) return { ok: false, error: 'Equipment item not found.' };

    const qty = Number(quantity);
    if (!qty || qty < 1) {
      return { ok: false, error: 'Quantity must be at least 1.' };
    }
    if (!isValidTimeRange(startTime, endTime)) {
      return { ok: false, error: 'End time must be after start time.' };
    }

    const usable = item.totalQuantity - item.maintenanceQuantity;
    const overlappingReserved = (item.reservations || [])
      .filter((r) => hasTimeOverlap(startTime, endTime, r.startTime, r.endTime))
      .reduce((sum, r) => sum + (Number(r.quantity) || 0), 0);

    if (overlappingReserved + qty > usable) {
      return {
        ok: false,
        error: `Cannot reserve ${qty} unit(s). Only ${Math.max(0, usable - overlappingReserved)} unit(s) available during this time slot.`,
      };
    }

    const newRes = {
      id: `RES-${Date.now().toString().slice(-4)}`,
      surgeryId,
      quantity: qty,
      startTime,
      endTime,
    };
    const updated = records.map((e) =>
      e.id === equipmentId
        ? { ...e, reservations: [...(e.reservations || []), newRes] }
        : e,
    );
    writeStorage(updated);
    return { ok: true, equipment: updated };
  },

  releaseReservation(equipmentId, reservationId) {
    const records = readStorage();
    const updated = records.map((e) =>
      e.id === equipmentId
        ? {
            ...e,
            reservations: (e.reservations || []).filter(
              (r) => r.id !== reservationId,
            ),
          }
        : e,
    );
    writeStorage(updated);
    return updated;
  },

  releaseBySurgery(surgeryId) {
    const records = readStorage();
    const updated = records.map((e) => ({
      ...e,
      reservations: (e.reservations || []).filter(
        (r) => r.surgeryId !== surgeryId,
      ),
    }));
    writeStorage(updated);
    return updated;
  },

  getStats() {
    const records = readStorage();
    const totalUnits = records.reduce((s, e) => s + e.totalQuantity, 0);
    const maintenanceUnits = records.reduce(
      (s, e) => s + e.maintenanceQuantity,
      0,
    );
    const availableUnits = records.reduce(
      (s, e) => s + getAvailableUnits(e),
      0,
    );
    const lowStockCount = records.filter(
      (e) => getAvailableUnits(e) <= 1,
    ).length;

    return {
      totalItems: records.length,
      totalUnits,
      availableUnits,
      maintenanceUnits,
      lowStockCount,
    };
  },
};
