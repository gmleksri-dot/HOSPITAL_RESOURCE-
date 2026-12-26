process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const AppError = require('../src/utils/AppError');
const { hasTimeOverlap } = require('../src/utils/schedulingUtils');
const surgeryRepository = require('../src/repositories/surgeryRepository');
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

test('Surgery API suite — booking, conflicts, adjacent slot, cancel, RBAC', async (t) => {
  const surgeries = [];

  const origCreate = surgeryRepository.create;
  const origCancel = surgeryRepository.cancel;
  const origUpdate = surgeryRepository.update;

  function checkConflicts(candidate, excludeId = null) {
    const active = surgeries.filter(
      (s) => s.status !== 'cancelled' && s.surgeryId !== excludeId,
    );
    const tOverlap = active.find(
      (s) =>
        s.theatreId === candidate.theatreId &&
        hasTimeOverlap(candidate.startTime, candidate.endTime, s.startTime, s.endTime),
    );
    if (tOverlap) {
      throw new AppError(`Theatre conflict: overlaps with ${tOverlap.surgeryCode}`, 409);
    }
    const dOverlap = active.find(
      (s) =>
        s.doctorId === candidate.doctorId &&
        hasTimeOverlap(candidate.startTime, candidate.endTime, s.startTime, s.endTime),
    );
    if (dOverlap) {
      throw new AppError(`Surgeon conflict: overlaps with ${dOverlap.surgeryCode}`, 409);
    }
  }

  surgeryRepository.create = async (payload) => {
    checkConflicts(payload);
    const id = surgeries.length + 1;
    const rec = {
      surgeryId: id,
      surgeryCode: `SUR-${String(id).padStart(4, '0')}`,
      ...payload,
      status: 'scheduled',
    };
    surgeries.push(rec);
    return rec;
  };
  surgeryRepository.update = async (id, payload) => {
    const current = surgeries.find((s) => s.surgeryId === id);
    if (!current) throw new AppError('Surgery not found', 404);
    const next = { ...current, ...payload };
    checkConflicts(next, id);
    Object.assign(current, next);
    return current;
  };
  surgeryRepository.cancel = async (id) => {
    const current = surgeries.find((s) => s.surgeryId === id);
    if (!current) throw new AppError('Surgery not found', 404);
    current.status = 'cancelled';
    return current;
  };

  const server = app.listen(0);
  const otToken = makeToken('ot_coordinator');
  const nurseToken = makeToken('nurse');

  t.after(() => {
    surgeryRepository.create = origCreate;
    surgeryRepository.cancel = origCancel;
    surgeryRepository.update = origUpdate;
    server.close();
  });

  // 1. Valid booking -> 201
  const s1 = await requestJson(server, 'POST', '/api/surgeries', {
    token: otToken,
    body: {
      patientId: 1,
      doctorId: 2,
      theatreId: 1,
      surgeryType: 'Demo General Surgery',
      startTime: '2026-12-28 10:00:00',
      endTime: '2026-12-28 12:00:00',
    },
  });
  assert.equal(s1.statusCode, 201);
  assert.equal(s1.body.data.surgeryCode, 'SUR-0001');

  // 2. Theatre conflict -> 409
  const theatreConflict = await requestJson(server, 'POST', '/api/surgeries', {
    token: otToken,
    body: {
      patientId: 2,
      doctorId: 3,
      theatreId: 1,
      surgeryType: 'Overlap OT',
      startTime: '2026-12-28 11:00:00',
      endTime: '2026-12-28 13:00:00',
    },
  });
  assert.equal(theatreConflict.statusCode, 409);

  // 3. Doctor conflict -> 409
  const doctorConflict = await requestJson(server, 'POST', '/api/surgeries', {
    token: otToken,
    body: {
      patientId: 2,
      doctorId: 2,
      theatreId: 2,
      surgeryType: 'Overlap Doctor',
      startTime: '2026-12-28 11:00:00',
      endTime: '2026-12-28 13:00:00',
    },
  });
  assert.equal(doctorConflict.statusCode, 409);

  // 4. Adjacent non-overlapping booking -> 201
  const s2 = await requestJson(server, 'POST', '/api/surgeries', {
    token: otToken,
    body: {
      patientId: 2,
      doctorId: 2,
      theatreId: 1,
      surgeryType: 'Adjacent Surgery',
      startTime: '2026-12-28 12:00:00',
      endTime: '2026-12-28 14:00:00',
    },
  });
  assert.equal(s2.statusCode, 201);

  // 5. Invalid end time -> 400
  const badTime = await requestJson(server, 'POST', '/api/surgeries', {
    token: otToken,
    body: {
      patientId: 2,
      doctorId: 3,
      theatreId: 3,
      surgeryType: 'Bad Time',
      startTime: '2026-12-28 14:00:00',
      endTime: '2026-12-28 12:00:00',
    },
  });
  assert.equal(badTime.statusCode, 400);

  // 6. Cancel s1, then rebook same slot -> 201 (cancelled ignored)
  const cancelled = await requestJson(server, 'POST', '/api/surgeries/1/cancel', {
    token: otToken,
  });
  assert.equal(cancelled.statusCode, 200);
  assert.equal(cancelled.body.data.status, 'cancelled');

  const rebook = await requestJson(server, 'POST', '/api/surgeries', {
    token: otToken,
    body: {
      patientId: 3,
      doctorId: 2,
      theatreId: 1,
      surgeryType: 'Rebooked Slot',
      startTime: '2026-12-28 10:00:00',
      endTime: '2026-12-28 12:00:00',
    },
  });
  assert.equal(rebook.statusCode, 201);

  // 7. RBAC: nurse cannot create -> 403
  const forbidden = await requestJson(server, 'POST', '/api/surgeries', {
    token: nurseToken,
    body: {
      patientId: 4,
      doctorId: 4,
      theatreId: 4,
      surgeryType: 'Unauthorized',
      startTime: '2026-12-28 15:00:00',
      endTime: '2026-12-28 16:00:00',
    },
  });
  assert.equal(forbidden.statusCode, 403);
});
