const { pool } = require('../config/db');

async function getDashboardData() {
  const [[patientsRow]] = await pool.query(`SELECT COUNT(*) AS total FROM patients`);
  const [[emergencyRow]] = await pool.query(
    `SELECT
       SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) AS waiting,
       SUM(CASE WHEN status = 'waiting' AND priority = 1 THEN 1 ELSE 0 END) AS critical
     FROM emergency_visits`,
  );
  const [[bedsRow]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
       SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) AS occupied,
       SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance
     FROM beds`,
  );
  const [[theatresRow]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
       SUM(CASE WHEN status = 'in_surgery' THEN 1 ELSE 0 END) AS inSurgery
     FROM operation_theatres`,
  );
  const [upcomingRows] = await pool.query(
    `SELECT surgery_id, surgery_code, theatre_id, surgery_type, start_time, end_time, status
     FROM surgeries
     WHERE status = 'scheduled' AND start_time >= NOW()
     ORDER BY start_time ASC
     LIMIT 5`,
  );

  return {
    patients: {
      total: Number(patientsRow.total) || 0,
    },
    emergency: {
      waiting: Number(emergencyRow.waiting) || 0,
      critical: Number(emergencyRow.critical) || 0,
    },
    beds: {
      total: Number(bedsRow.total) || 0,
      available: Number(bedsRow.available) || 0,
      occupied: Number(bedsRow.occupied) || 0,
      maintenance: Number(bedsRow.maintenance) || 0,
    },
    theatres: {
      total: Number(theatresRow.total) || 0,
      available: Number(theatresRow.available) || 0,
      inSurgery: Number(theatresRow.inSurgery) || 0,
    },
    upcomingSurgeries: upcomingRows.map((r) => ({
      surgeryId: r.surgery_id,
      surgeryCode: r.surgery_code,
      theatreId: r.theatre_id,
      surgeryType: r.surgery_type,
      startTime: r.start_time,
      endTime: r.end_time,
      status: r.status,
    })),
  };
}

async function getBedUtilization({ department } = {}) {
  const params = [];
  const where = department ? 'WHERE department = ?' : '';
  if (department) params.push(department);

  const [[row]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) AS occupied,
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
       SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) AS reserved,
       SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance
     FROM beds ${where}`,
    params,
  );

  const total = Number(row.total) || 0;
  const occupied = Number(row.occupied) || 0;
  return {
    department: department || 'all',
    total,
    occupied,
    available: Number(row.available) || 0,
    reserved: Number(row.reserved) || 0,
    maintenance: Number(row.maintenance) || 0,
    utilizationPercentage: total > 0 ? Math.round((occupied / total) * 100) : 0,
  };
}

async function getEmergencyFlow({ from, to } = {}) {
  const conditions = [];
  const params = [];
  if (from) {
    conditions.push('arrival_time >= ?');
    params.push(from);
  }
  if (to) {
    conditions.push('arrival_time <= ?');
    params.push(to);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [[row]] = await pool.query(
    `SELECT
       COUNT(*) AS totalVisits,
       SUM(CASE WHEN priority = 1 THEN 1 ELSE 0 END) AS criticalCount,
       SUM(CASE WHEN priority = 2 THEN 1 ELSE 0 END) AS urgentCount,
       SUM(CASE WHEN priority = 3 THEN 1 ELSE 0 END) AS normalCount,
       AVG(
         CASE
           WHEN treatment_start_time IS NOT NULL
           THEN GREATEST(0, TIMESTAMPDIFF(MINUTE, arrival_time, treatment_start_time))
           ELSE NULL
         END
       ) AS avgWaitingMinutes
     FROM emergency_visits ${where}`,
    params,
  );

  return {
    totalVisits: Number(row.totalVisits) || 0,
    criticalCount: Number(row.criticalCount) || 0,
    urgentCount: Number(row.urgentCount) || 0,
    normalCount: Number(row.normalCount) || 0,
    avgWaitingMinutes:
      row.avgWaitingMinutes !== null && row.avgWaitingMinutes !== undefined
        ? Math.round(Number(row.avgWaitingMinutes))
        : 0,
  };
}

async function getTheatreUtilization({ from, to, configuredHoursPerDay = 8 } = {}) {
  const [[theatreCountRow]] = await pool.query(
    `SELECT COUNT(*) AS totalTheatres FROM operation_theatres`,
  );
  const totalTheatres = Number(theatreCountRow.totalTheatres) || 0;

  if (!configuredHoursPerDay || configuredHoursPerDay <= 0 || totalTheatres === 0) {
    return {
      configured: false,
      message: 'Theatre operating hours or theatre inventory not configured',
      bookedHours: 0,
      availableHours: 0,
      utilizationPercentage: 0,
    };
  }

  const conditions = [`status <> 'cancelled'`];
  const params = [];
  if (from) {
    conditions.push('start_time >= ?');
    params.push(from);
  }
  if (to) {
    conditions.push('end_time <= ?');
    params.push(to);
  }

  const [[bookedRow]] = await pool.query(
    `SELECT COALESCE(SUM(TIMESTAMPDIFF(MINUTE, start_time, end_time)) / 60, 0) AS bookedHours
     FROM surgeries
     WHERE ${conditions.join(' AND ')}`,
    params,
  );

  const bookedHours = Number(Number(bookedRow.bookedHours || 0).toFixed(2));
  const availableHours = totalTheatres * configuredHoursPerDay;
  return {
    configured: true,
    denominatorNote: `Configured ${configuredHoursPerDay}h per theatre (${totalTheatres} theatres)`,
    bookedHours,
    availableHours,
    utilizationPercentage:
      availableHours > 0 ? Math.round((bookedHours / availableHours) * 100) : 0,
  };
}

async function getEquipmentAvailability() {
  const [[row]] = await pool.query(
    `SELECT
       COALESCE(SUM(total_quantity), 0) AS totalUnits,
       COALESCE(SUM(available_quantity), 0) AS availableUnits,
       COALESCE(SUM(maintenance_quantity), 0) AS maintenanceUnits
     FROM equipment`,
  );
  const totalUnits = Number(row.totalUnits) || 0;
  const availableUnits = Number(row.availableUnits) || 0;
  return {
    totalUnits,
    availableUnits,
    maintenanceUnits: Number(row.maintenanceUnits) || 0,
    availabilityPercentage:
      totalUnits > 0 ? Math.round((availableUnits / totalUnits) * 100) : 0,
  };
}

module.exports = {
  getDashboardData,
  getBedUtilization,
  getEmergencyFlow,
  getTheatreUtilization,
  getEquipmentAvailability,
};
