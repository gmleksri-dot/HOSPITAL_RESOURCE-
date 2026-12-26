/* ==========================================================================
   MediResource — Pure Report & Analytics Utilities (Phase 11)
   All calculations derive from shared demo repositories.
   ========================================================================== */

export function calculateBedOccupancy(beds = []) {
  const total = beds.length;
  const occupied = beds.filter(
    (b) => b.status === 'Occupied' || b.status === 'Reserved',
  ).length;
  const available = beds.filter((b) => b.status === 'Available').length;
  const maintenance = beds.filter((b) => b.status === 'Maintenance').length;
  const rate = total > 0 ? Math.round((occupied / total) * 100) : 0;
  return { total, occupied, available, maintenance, rate };
}

export function calculateEmergencyAvgWait(visits = []) {
  // Use only demo records with a treatment start (status !== 'Waiting')
  const qualifying = visits.filter(
    (v) => v.status !== 'Waiting' && Number(v.waitMinutes) >= 0,
  );
  if (qualifying.length === 0) {
    return { qualifyingCount: 0, avgWaitMinutes: 0 };
  }
  const totalWait = qualifying.reduce(
    (sum, v) => sum + (Number(v.waitMinutes) || 0),
    0,
  );
  return {
    qualifyingCount: qualifying.length,
    avgWaitMinutes: Math.round(totalWait / qualifying.length),
  };
}

export function calculateTheatreUtilization(
  theatres = [],
  surgeries = [],
  configuredHoursPerTheatre = 8,
) {
  const activeSurgeries = surgeries.filter((s) => s.status !== 'Cancelled');
  const totalAvailableHours = theatres.length * configuredHoursPerTheatre;

  let totalBookedHours = 0;
  const byTheatre = theatres.map((theatre) => {
    const theatreSurgeries = activeSurgeries.filter(
      (s) => s.theatre === theatre.name,
    );
    const bookedHours = theatreSurgeries.reduce((sum, s) => {
      const start = new Date(s.startTime).getTime();
      const end = new Date(s.endTime).getTime();
      if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return sum;
      return sum + (end - start) / (1000 * 60 * 60);
    }, 0);
    totalBookedHours += bookedHours;
    return {
      name: theatre.name.split('—')[0].trim(),
      bookedHours: Number(bookedHours.toFixed(1)),
      availableHours: configuredHoursPerTheatre,
    };
  });

  const rate =
    totalAvailableHours > 0
      ? Math.round((totalBookedHours / totalAvailableHours) * 100)
      : 0;

  return {
    totalBookedHours: Number(totalBookedHours.toFixed(1)),
    totalAvailableHours,
    rate,
    byTheatre,
  };
}

export function calculateEquipmentAvailability(equipment = []) {
  const totalUnits = equipment.reduce((sum, e) => sum + e.totalQuantity, 0);
  const availableUnits = equipment.reduce((sum, e) => {
    const reserved = (e.reservations || []).reduce(
      (rSum, r) => rSum + (Number(r.quantity) || 0),
      0,
    );
    return sum + Math.max(0, e.totalQuantity - e.maintenanceQuantity - reserved);
  }, 0);
  const rate =
    totalUnits > 0 ? Math.round((availableUnits / totalUnits) * 100) : 0;
  return { totalUnits, availableUnits, rate };
}

/** Explicitly labeled fictional trend data for UI chart demonstration */
export const FICTIONAL_WEEKLY_ED_TREND = [
  { day: 'Mon', visits: 14 },
  { day: 'Tue', visits: 18 },
  { day: 'Wed', visits: 15 },
  { day: 'Thu', visits: 21 },
  { day: 'Fri', visits: 24 },
  { day: 'Sat', visits: 19 },
  { day: 'Sun', visits: 16 },
];

export function exportToCsv(filename, rows = []) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const val = String(row[key] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(','),
    ),
  ];

  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
