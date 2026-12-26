process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const AppError = require('../src/utils/AppError');
const emergencyRepository = require('../src/repositories/emergencyRepository');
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

test('Emergency API suite — queue order, doctor assign, status, stats, RBAC', async (t) => {
  const visits = [
    {
      visitId: 1,
      patientId: 1,
      priority: 2,
      arrivalTime: '2026-12-28 09:20:00',
      treatmentStartTime: null,
      doctorId: null,
      status: 'waiting',
    },
    {
      visitId: 2,
      patientId: 2,
      priority: 1,
      arrivalTime: '2026-12-28 09:15:00',
      treatmentStartTime: null,
      doctorId: null,
      status: 'waiting',
    },
    {
      visitId: 3,
      patientId: 3,
      priority: 1,
      arrivalTime: '2026-12-28 09:05:00',
      treatmentStartTime: '2026-12-28 09:35:00',
      doctorId: 1,
      status: 'in_treatment',
    },
  ];

  const origQueue = emergencyRepository.getQueue;
  const origStats = emergencyRepository.getStats;
  const origCreate = emergencyRepository.create;
  const origUpdateStatus = emergencyRepository.updateStatus;
  const origAssignDoctor = emergencyRepository.assignDoctor;

  emergencyRepository.getQueue = async () =>
    visits
      .filter((v) => v.status === 'waiting')
      .sort(
        (a, b) =>
          a.priority - b.priority ||
          a.arrivalTime.localeCompare(b.arrivalTime) ||
          a.visitId - b.visitId,
      );
  emergencyRepository.getStats = async () => {
    const waiting = visits.filter((v) => v.status === 'waiting');
    const treated = visits.filter((v) => v.treatmentStartTime);
    const totalWait = treated.reduce(
      (sum, v) =>
        sum +
        Math.round(
          (new Date(v.treatmentStartTime) - new Date(v.arrivalTime)) / 60000,
        ),
      0,
    );
    return {
      waitingCount: waiting.length,
      criticalWaitingCount: waiting.filter((v) => v.priority === 1).length,
      inTreatmentCount: visits.filter((v) => v.status === 'in_treatment').length,
      avgWaitingMinutes: treated.length ? Math.round(totalWait / treated.length) : 0,
    };
  };
  emergencyRepository.create = async (payload) => {
    if (payload.patientId === 999) {
      throw new AppError('Patient not found', 404);
    }
    const v = {
      visitId: visits.length + 1,
      patientId: payload.patientId,
      priority: payload.priority,
      arrivalTime: payload.arrivalTime,
      treatmentStartTime: null,
      doctorId: null,
      status: 'waiting',
    };
    visits.push(v);
    return v;
  };
  emergencyRepository.assignDoctor = async (visitId, doctorId) => {
    const v = visits.find((item) => item.visitId === visitId);
    if (!v) throw new AppError('Emergency visit not found', 404);
    v.doctorId = doctorId;
    return v;
  };
  emergencyRepository.updateStatus = async (visitId, status) => {
    const v = visits.find((item) => item.visitId === visitId);
    if (!v) throw new AppError('Emergency visit not found', 404);
    v.status = status;
    return v;
  };

  const server = app.listen(0);
  const nurseToken = makeToken('nurse');
  const otToken = makeToken('ot_coordinator');

  t.after(() => {
    emergencyRepository.getQueue = origQueue;
    emergencyRepository.getStats = origStats;
    emergencyRepository.create = origCreate;
    emergencyRepository.updateStatus = origUpdateStatus;
    emergencyRepository.assignDoctor = origAssignDoctor;
    server.close();
  });

  // Unauthorized role (ot_coordinator cannot access ED)
  const forbidden = await requestJson(server, 'GET', '/api/emergency/queue', {
    token: otToken,
  });
  assert.equal(forbidden.statusCode, 403);

  // Create valid visit with same priority (1) but earlier arrival
  const created = await requestJson(server, 'POST', '/api/emergency', {
    token: nurseToken,
    body: {
      patientId: 4,
      priority: 1,
      complaint: 'Demo emergency case',
      arrivalTime: '2026-12-28 09:10:00',
    },
  });
  assert.equal(created.statusCode, 201);

  // Invalid priority (400)
  const badPriority = await requestJson(server, 'POST', '/api/emergency', {
    token: nurseToken,
    body: {
      patientId: 4,
      priority: 5,
      arrivalTime: '2026-12-28 09:10:00',
    },
  });
  assert.equal(badPriority.statusCode, 400);

  // Invalid patient (404)
  const badPatient = await requestJson(server, 'POST', '/api/emergency', {
    token: nurseToken,
    body: {
      patientId: 999,
      priority: 2,
      arrivalTime: '2026-12-28 09:10:00',
    },
  });
  assert.equal(badPatient.statusCode, 404);

  // Queue sorting: priority 1 (09:10) before priority 1 (09:15) before priority 2 (09:20)
  const queueRes = await requestJson(server, 'GET', '/api/emergency/queue', {
    token: nurseToken,
  });
  assert.equal(queueRes.statusCode, 200);
  assert.deepEqual(
    queueRes.body.data.queue.map((v) => v.visitId),
    [4, 2, 1],
  );

  // Assign doctor & update status
  const assignRes = await requestJson(server, 'PATCH', '/api/emergency/2/doctor', {
    token: nurseToken,
    body: { doctorId: 1 },
  });
  assert.equal(assignRes.statusCode, 200);
  assert.equal(assignRes.body.data.doctorId, 1);

  const statusRes = await requestJson(server, 'PATCH', '/api/emergency/2/status', {
    token: nurseToken,
    body: { status: 'in_treatment' },
  });
  assert.equal(statusRes.statusCode, 200);
  assert.equal(statusRes.body.data.status, 'in_treatment');

  // Stats check (visit 3 waited 30 minutes)
  const statsRes = await requestJson(server, 'GET', '/api/emergency/stats', {
    token: nurseToken,
  });
  assert.equal(statsRes.statusCode, 200);
  assert.equal(statsRes.body.data.avgWaitingMinutes, 30);
});
