const dashboardRepository = require('../repositories/dashboardRepository');

async function getDashboard() {
  return dashboardRepository.getDashboardData();
}

module.exports = {
  getDashboard,
};
