process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const dashboardRepository = require('../src/repositories/dashboardRepository');
const app = require('../src/app');

function makeToken(role = 'admin') {
  return jwt.sign({ sub: 1, role }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

function requestJson(server, method, path, { token } = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

test('Dashboard & Reports API suite — counts, zero denom, date filters, auth', async (t) => {
  const origDashboard = dashboardRepository.getDashboardData;
  const origBed = dashboardRepository.getBedUtilization;
  const origEd = dashboardRepository.getEmergencyFlow;
  const origOt = dashboardRepository.getTheatreUtilization;
  const origEq = dashboardRepository.getEquipmentAvailability;

  dashboardRepository.getDashboardData = async () => ({
    patients: { total: 8 },
    emergency: { waiting: 4, critical: 1 },
    beds: { total: 12, available: 4, occupied: 6, maintenance: 2 },
    theatres: { total: 6, available: 3, inSurgery: 1 },
    upcomingSurgeries: [],
  });
  dashboardRepository.getBedUtilization = async () => ({
    department: 'all',
    total: 0,
    occupied: 0,
    available: 0,
    reserved: 0,
    maintenance: 0,
    utilizationPercentage: 0,
  });
  dashboardRepository.getEmergencyFlow = async () => ({
    totalVisits: 4,
    criticalCount: 1,
    urgentCount: 2,
    normalCount: 1,
    avgWaitingMinutes: 22,
  });
  dashboardRepository.getTheatreUtilization = async () => ({
    configured: true,
    denominatorNote: 'Configured 8h per theatre (6 theatres)',
    bookedHours: 12,
    availableHours: 48,
    utilizationPercentage: 25,
  });
  dashboardRepository.getEquipmentAvailability = async () => ({
    totalUnits: 0,
    availableUnits: 0,
    maintenanceUnits: 0,
    availabilityPercentage: 0,
  });

  const server = app.listen(0);
  const adminToken = makeToken('admin');

  t.after(() => {
    dashboardRepository.getDashboardData = origDashboard;
    dashboardRepository.getBedUtilization = origBed;
    dashboardRepository.getEmergencyFlow = origEd;
    dashboardRepository.getTheatreUtilization = origOt;
    dashboardRepository.getEquipmentAvailability = origEq;
    server.close();
  });

  // Unauthenticated -> 401
  const unauth = await requestJson(server, 'GET', '/api/dashboard');
  assert.equal(unauth.statusCode, 401);

  // Dashboard counts
  const dash = await requestJson(server, 'GET', '/api/dashboard', { token: adminToken });
  assert.equal(dash.statusCode, 200);
  assert.equal(dash.body.data.patients.total, 8);
  assert.equal(dash.body.data.beds.occupied, 6);

  // Zero denominator bed utilization
  const bedRep = await requestJson(server, 'GET', '/api/reports/bed-utilization', {
    token: adminToken,
  });
  assert.equal(bedRep.statusCode, 200);
  assert.equal(bedRep.body.data.utilizationPercentage, 0);

  // Emergency flow avg waiting time
  const edRep = await requestJson(server, 'GET', '/api/reports/emergency-flow', {
    token: adminToken,
  });
  assert.equal(edRep.statusCode, 200);
  assert.equal(edRep.body.data.avgWaitingMinutes, 22);

  // Invalid date range -> 400
  const badRange = await requestJson(
    server,
    'GET',
    '/api/reports/emergency-flow?from=2026-12-30&to=2026-12-01',
    { token: adminToken },
  );
  assert.equal(badRange.statusCode, 400);

  // Theatre utilization
  const otRep = await requestJson(server, 'GET', '/api/reports/theatre-utilization', {
    token: adminToken,
  });
  assert.equal(otRep.statusCode, 200);
  assert.equal(otRep.body.data.utilizationPercentage, 25);

  // Equipment availability zero denominator
  const eqRep = await requestJson(server, 'GET', '/api/reports/equipment-availability', {
    token: adminToken,
  });
  assert.equal(eqRep.statusCode, 200);
  assert.equal(eqRep.body.data.availabilityPercentage, 0);
});
