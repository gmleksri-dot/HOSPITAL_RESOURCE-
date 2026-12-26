process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const AppError = require('../src/utils/AppError');
const bedRepository = require('../src/repositories/bedRepository');
const app = require('../src/app');

function makeToken(role = 'nurse') {
  return jwt.sign({ sub: 1, role }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

function requestJson(server, method, path, { body, token } = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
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
    if (payload) req.write(payload);
    req.end();
  });
}

test('Bed API suite — allocate, conflict, release, status guard, stats', async (t) => {
  const beds = [
    { bedId: 1, bedNumber: 'ED-01', department: 'Emergency', bedType: 'Acute Bay', status: 'available' },
    { bedId: 2, bedNumber: 'ED-02', department: 'Emergency', bedType: 'Acute Bay', status: 'available' },
  ];
  const allocations = [];

  const origAllocate = bedRepository.allocate;
  const origRelease = bedRepository.release;
  const origUpdateStatus = bedRepository.updateStatus;
  const origGetStats = bedRepository.getStats;

  bedRepository.allocate = async (bedId, { patientId, visitId = null }) => {
    const bed = beds.find((b) => b.bedId === bedId);
    if (!bed) throw new AppError('Bed not found', 404);
    if (bed.status !== 'available') {
      throw new AppError(`Bed is currently ${bed.status} and cannot be allocated`, 409);
    }
    const existing = allocations.find(
      (a) => a.patientId === patientId && a.status === 'active',
    );
    if (existing) {
      throw new AppError('Patient already has an active bed allocation', 409);
    }
    const alloc = {
      allocationId: allocations.length + 1,
      bedId,
      patientId,
      visitId,
      status: 'active',
    };
    allocations.push(alloc);
    bed.status = 'occupied';
    return alloc;
  };
  bedRepository.release = async (bedId) => {
    const bed = beds.find((b) => b.bedId === bedId);
    const active = allocations.find((a) => a.bedId === bedId && a.status === 'active');
    if (!active) throw new AppError('No active allocation found for this bed', 409);
    active.status = 'released';
    bed.status = 'available';
    return { bedId, allocationId: active.allocationId, status: 'available' };
  };
  bedRepository.updateStatus = async (bedId, status) => {
    const bed = beds.find((b) => b.bedId === bedId);
    const active = allocations.find((a) => a.bedId === bedId && a.status === 'active');
    if (active) {
      throw new AppError(
        'Cannot change bed status directly while an active allocation exists',
        409,
      );
    }
    bed.status = status;
    return bed;
  };
  bedRepository.getStats = async () => {
    const total = beds.length;
    const occupied = beds.filter((b) => b.status === 'occupied').length;
    return {
      total,
      available: beds.filter((b) => b.status === 'available').length,
      occupied,
      reserved: 0,
      maintenance: beds.filter((b) => b.status === 'maintenance').length,
      occupancyPercentage: total > 0 ? Math.round((occupied / total) * 100) : 0,
    };
  };

  const server = app.listen(0);
  const nurseToken = makeToken('nurse');

  t.after(() => {
    bedRepository.allocate = origAllocate;
    bedRepository.release = origRelease;
    bedRepository.updateStatus = origUpdateStatus;
    bedRepository.getStats = origGetStats;
    server.close();
  });

  // Allocate available bed -> 201
  const alloc1 = await requestJson(server, 'POST', '/api/beds/1/allocate', {
    token: nurseToken,
    body: { patientId: 10 },
  });
  assert.equal(alloc1.statusCode, 201);

  // Reject occupied bed -> 409
  const occupiedErr = await requestJson(server, 'POST', '/api/beds/1/allocate', {
    token: nurseToken,
    body: { patientId: 11 },
  });
  assert.equal(occupiedErr.statusCode, 409);

  // Reject duplicate active patient allocation -> 409
  const dupPatient = await requestJson(server, 'POST', '/api/beds/2/allocate', {
    token: nurseToken,
    body: { patientId: 10 },
  });
  assert.equal(dupPatient.statusCode, 409);

  // Prevent maintenance change for occupied bed -> 409
  const maintErr = await requestJson(server, 'PATCH', '/api/beds/1/status', {
    token: nurseToken,
    body: { status: 'maintenance' },
  });
  assert.equal(maintErr.statusCode, 409);

  // Occupancy stats: 1 / 2 = 50%
  const stats = await requestJson(server, 'GET', '/api/beds/stats', {
    token: nurseToken,
  });
  assert.equal(stats.statusCode, 200);
  assert.equal(stats.body.data.occupancyPercentage, 50);

  // Release bed -> 200
  const rel = await requestJson(server, 'POST', '/api/beds/1/release', {
    token: nurseToken,
  });
  assert.equal(rel.statusCode, 200);
  assert.equal(rel.body.data.status, 'available');
});
