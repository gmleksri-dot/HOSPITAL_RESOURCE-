const AppError = require('../utils/AppError');
const dashboardRepository = require('../repositories/dashboardRepository');

function validateDateRange(from, to) {
  if (from && to) {
    const f = new Date(from).getTime();
    const t = new Date(to).getTime();
    if (Number.isNaN(f) || Number.isNaN(t) || f > t) {
      throw new AppError('Invalid date range: "from" must be before or equal to "to"', 400);
    }
  }
}

async function getBedUtilization(query) {
  return dashboardRepository.getBedUtilization({
    department: query.department ? String(query.department).trim() : '',
  });
}

async function getEmergencyFlow(query) {
  validateDateRange(query.from, query.to);
  return dashboardRepository.getEmergencyFlow({
    from: query.from || null,
    to: query.to || null,
  });
}

async function getTheatreUtilization(query) {
  validateDateRange(query.from, query.to);
  const configuredHours = query.hoursPerDay
    ? Number(query.hoursPerDay)
    : 8;
  return dashboardRepository.getTheatreUtilization({
    from: query.from || null,
    to: query.to || null,
    configuredHoursPerDay: configuredHours,
  });
}

async function getEquipmentAvailability() {
  return dashboardRepository.getEquipmentAvailability();
}

module.exports = {
  getBedUtilization,
  getEmergencyFlow,
  getTheatreUtilization,
  getEquipmentAvailability,
};
