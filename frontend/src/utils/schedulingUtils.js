/* ==========================================================================
   MediResource — Pure Surgery Scheduling Conflict Utilities (Phase 09)
   Reusable, deterministic functions with zero side effects.
   ========================================================================== */

export function isValidTimeRange(startTime, endTime) {
  if (!startTime || !endTime) return false;
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return end > start;
}

export function hasTimeOverlap(startA, endA, startB, endB) {
  const aS = new Date(startA).getTime();
  const aE = new Date(endA).getTime();
  const bS = new Date(startB).getTime();
  const bE = new Date(endB).getTime();
  if ([aS, aE, bS, bE].some((v) => Number.isNaN(v))) return false;
  return aS < bE && aE > bS;
}

export function formatShortTime(dateTimeStr) {
  if (!dateTimeStr) return '';
  const parts = String(dateTimeStr).split('T');
  return parts[1] ? parts[1].slice(0, 5) : dateTimeStr;
}

export function getDatePart(dateTimeStr) {
  if (!dateTimeStr) return '';
  return String(dateTimeStr).split('T')[0] || '';
}

/**
 * Checks a candidate booking against existing bookings and equipment limits.
 * Ignores cancelled bookings and the booking being edited (matching id).
 */
export function detectScheduleConflicts(
  candidate,
  existingBookings = [],
  equipmentCatalog = [],
) {
  const conflicts = [];

  if (!isValidTimeRange(candidate.startTime, candidate.endTime)) {
    conflicts.push({
      type: 'time',
      severity: 'danger',
      message: 'End date and time must be strictly after the start date and time.',
    });
    return conflicts;
  }

  const activeBookings = existingBookings.filter(
    (b) => b.status !== 'Cancelled' && b.id !== candidate.id,
  );

  const overlapping = activeBookings.filter((b) =>
    hasTimeOverlap(candidate.startTime, candidate.endTime, b.startTime, b.endTime),
  );

  // 1. Theatre overlap
  const theatreConflict = overlapping.find(
    (b) => b.theatre === candidate.theatre,
  );
  if (theatreConflict) {
    conflicts.push({
      type: 'theatre',
      severity: 'danger',
      message: `Theatre conflict: ${candidate.theatre} is already booked by ${theatreConflict.id} (${formatShortTime(theatreConflict.startTime)}–${formatShortTime(theatreConflict.endTime)}).`,
    });
  }

  // 2. Surgeon overlap
  const surgeonConflict = overlapping.find(
    (b) => b.surgeon === candidate.surgeon,
  );
  if (surgeonConflict) {
    conflicts.push({
      type: 'surgeon',
      severity: 'danger',
      message: `Surgeon conflict: ${candidate.surgeon} is already assigned to ${surgeonConflict.id} (${formatShortTime(surgeonConflict.startTime)}–${formatShortTime(surgeonConflict.endTime)}).`,
    });
  }

  // 3. Equipment quantity conflicts
  const required = candidate.requiredEquipment || [];
  for (const itemName of required) {
    const catalogEntry = equipmentCatalog.find((eq) => eq.name === itemName);
    if (!catalogEntry) continue;
    const usedCount = overlapping.filter((b) =>
      (b.requiredEquipment || []).includes(itemName),
    ).length;
    if (usedCount + 1 > catalogEntry.quantity) {
      conflicts.push({
        type: 'equipment',
        severity: 'warning',
        message: `Equipment conflict: "${itemName}" has only ${catalogEntry.quantity} demo unit(s) available and ${usedCount} already reserved in this time window.`,
      });
    }
  }

  return conflicts;
}
