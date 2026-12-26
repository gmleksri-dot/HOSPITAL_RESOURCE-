process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const AppError = require('../src/utils/AppError');
const theatreRepository = require('../src/repositories/theatreRepository');
const app = require('../src/app');

function makeToken(role = 'ot_coordinator') {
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

test('Theatre API suite — CRUD, status guards, stats, RBAC', async (t) => {
  const theatres = [
    {
      theatreId: 1,
      theatreCode: 'OT-0001',
      theatreName: 'Operation Theatre 01',
      theatreType: 'General Surgery',
      status: 'in_surgery',
      hasActiveSurgery: true,
    },
  ];

  const origCreate = theatreRepository.create;
  const origUpdateStatus = theatreRepository.updateStatus;
  const origGetStats = theatreRepository.getStats;
  const origFindById = theatreRepository.findById;
  const origGetSchedule = theatreRepository.getSchedule;

  theatreRepository.findById = async (id) =>
    theatres.find((th) => th.theatreId === id) || null;
  theatreRepository.getSchedule = async () => [
    { surgeryId: 10, surgeryCode: 'SRG-2104', status: 'in_progress' },
  ];
  theatreRepository.create = async (payload) => {
    const id = theatres.length + 1;
    const created = {
      theatreId: id,
      theatreCode: `OT-${String(id).padStart(4, '0')}`,
      theatreName: payload.theatreName,
      theatreType: payload.theatreType ?? null,
      status: 'available',
      hasActiveSurgery: false,
    };
    theatres.push(created);
    return created;
  };
  theatreRepository.updateStatus = async (id, status) => {
    const th = theatres.find((item) => item.theatreId === id);
    if (!th) throw new AppError('Operation theatre not found', 404);
    if ((status === 'available' || status === 'maintenance') && th.hasActiveSurgery) {
      throw new AppError(
        `Cannot set theatre to ${status} while an active surgery is in progress`,
        409,
      );
    }
    th.status = status;
    return th;
  };
  theatreRepository.getStats = async () => ({
    total: theatres.length,
    available: theatres.filter((th) => th.status === 'available').length,
    inSurgery: theatres.filter((th) => th.status === 'in_surgery').length,
    cleaning: 0,
    maintenance: 0,
    scheduledBookings: 2,
  });

  const server = app.listen(0);
  const otToken = makeToken('ot_coordinator');
  const nurseToken = makeToken('nurse');

  t.after(() => {
    theatreRepository.create = origCreate;
    theatreRepository.updateStatus = origUpdateStatus;
    theatreRepository.getStats = origGetStats;
    theatreRepository.findById = origFindById;
    theatreRepository.getSchedule = origGetSchedule;
    server.close();
  });

  // Create theatre (ot_coordinator)
  const created = await requestJson(server, 'POST', '/api/theatres', {
    token: otToken,
    body: {
      theatreName: 'Operation Theatre 02',
      theatreType: 'Cardiac',
    },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.data.theatreCode, 'OT-0002');

  // Nurse cannot create theatre (403)
  const forbidden = await requestJson(server, 'POST', '/api/theatres', {
    token: nurseToken,
    body: { theatreName: 'Blocked OT' },
  });
  assert.equal(forbidden.statusCode, 403);

  // Prevent setting available while active surgery is in progress (409)
  const availErr = await requestJson(server, 'PATCH', '/api/theatres/1/status', {
    token: otToken,
    body: { status: 'available' },
  });
  assert.equal(availErr.statusCode, 409);

  // Prevent maintenance while active surgery is in progress (409)
  const maintErr = await requestJson(server, 'PATCH', '/api/theatres/1/status', {
    token: otToken,
    body: { status: 'maintenance' },
  });
  assert.equal(maintErr.statusCode, 409);

  // Stats & schedule
  const stats = await requestJson(server, 'GET', '/api/theatres/stats', {
    token: nurseToken,
  });
  assert.equal(stats.statusCode, 200);
  assert.equal(stats.body.data.total, 2);

  const sched = await requestJson(server, 'GET', '/api/theatres/1/schedule', {
    token: nurseToken,
  });
  assert.equal(sched.statusCode, 200);
  assert.equal(sched.body.data.schedule.length, 1);
});
