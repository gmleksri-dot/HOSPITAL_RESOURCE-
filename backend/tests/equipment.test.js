process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const AppError = require('../src/utils/AppError');
const { hasTimeOverlap } = require('../src/utils/schedulingUtils');
const equipmentRepository = require('../src/repositories/equipmentRepository');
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

test('Equipment API suite — CRUD, time-based reservations, conflicts, release', async (t) => {
  const equipment = [
    {
      equipmentId: 1,
      equipmentCode: 'EQ-0001',
      equipmentName: 'Ventilator',
      category: 'Monitoring',
      totalQuantity: 3,
      availableQuantity: 2,
      maintenanceQuantity: 1,
      status: 'active',
    },
  ];
  const surgeries = [
    { surgeryId: 1, startTime: '2026-12-28 09:00:00', endTime: '2026-12-28 11:00:00', status: 'scheduled' },
    { surgeryId: 2, startTime: '2026-12-28 10:00:00', endTime: '2026-12-28 12:00:00', status: 'scheduled' },
    { surgeryId: 3, startTime: '2026-12-28 12:00:00', endTime: '2026-12-28 14:00:00', status: 'scheduled' },
  ];
  const reservations = [];

  const origCreate = equipmentRepository.create;
  const origReserve = equipmentRepository.reserve;
  const origRelease = equipmentRepository.releaseReservation;

  equipmentRepository.create = async (payload) => {
    const id = equipment.length + 1;
    const item = {
      equipmentId: id,
      equipmentCode: `EQ-${String(id).padStart(4, '0')}`,
      ...payload,
      status: 'active',
    };
    equipment.push(item);
    return item;
  };
  equipmentRepository.reserve = async ({ surgeryId, equipmentId, quantity }) => {
    const item = equipment.find((e) => e.equipmentId === equipmentId);
    const surgery = surgeries.find((s) => s.surgeryId === surgeryId);
    if (!item || !surgery) throw new AppError('Not found', 404);

    const dup = reservations.find(
      (r) =>
        r.surgeryId === surgeryId &&
        r.equipmentId === equipmentId &&
        r.status === 'active',
    );
    if (dup) throw new AppError('Equipment is already reserved for this surgery', 409);

    const usable = item.totalQuantity - item.maintenanceQuantity;
    const overlappingQty = reservations
      .filter((r) => {
        if (r.equipmentId !== equipmentId || r.status !== 'active') return false;
        const other = surgeries.find((s) => s.surgeryId === r.surgeryId);
        return other && hasTimeOverlap(surgery.startTime, surgery.endTime, other.startTime, other.endTime);
      })
      .reduce((sum, r) => sum + r.quantity, 0);

    if (overlappingQty + quantity > usable) {
      throw new AppError('Insufficient equipment available for this time slot', 409);
    }

    const res = {
      reservationId: reservations.length + 1,
      surgeryId,
      equipmentId,
      quantity,
      status: 'active',
    };
    reservations.push(res);
    return res;
  };
  equipmentRepository.releaseReservation = async (reservationId) => {
    const r = reservations.find((item) => item.reservationId === reservationId);
    if (!r) throw new AppError('Reservation not found', 404);
    r.status = 'released';
    return { reservationId, status: 'released' };
  };

  const server = app.listen(0);
  const otToken = makeToken('ot_coordinator');

  t.after(() => {
    equipmentRepository.create = origCreate;
    equipmentRepository.reserve = origReserve;
    equipmentRepository.releaseReservation = origRelease;
    server.close();
  });

  // Add equipment -> 201
  const created = await requestJson(server, 'POST', '/api/equipment', {
    token: otToken,
    body: {
      equipmentName: 'Demo Patient Monitor',
      category: 'Monitoring',
      totalQuantity: 10,
      availableQuantity: 8,
      maintenanceQuantity: 2,
    },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.data.equipmentCode, 'EQ-0002');

  // Invalid quantity sum -> 400
  const badQty = await requestJson(server, 'POST', '/api/equipment', {
    token: otToken,
    body: {
      equipmentName: 'Bad Qty',
      totalQuantity: 5,
      availableQuantity: 4,
      maintenanceQuantity: 3,
    },
  });
  assert.equal(badQty.statusCode, 400);

  // Reserve 2 of 2 usable units for surgery 1 -> 201
  const r1 = await requestJson(server, 'POST', '/api/equipment/reservations', {
    token: otToken,
    body: { surgeryId: 1, equipmentId: 1, quantity: 2 },
  });
  assert.equal(r1.statusCode, 201);

  // Overlapping surgery 2 cannot reserve 1 unit -> 409
  const overlapErr = await requestJson(server, 'POST', '/api/equipment/reservations', {
    token: otToken,
    body: { surgeryId: 2, equipmentId: 1, quantity: 1 },
  });
  assert.equal(overlapErr.statusCode, 409);

  // Duplicate reservation for same surgery -> 409
  const dupErr = await requestJson(server, 'POST', '/api/equipment/reservations', {
    token: otToken,
    body: { surgeryId: 1, equipmentId: 1, quantity: 1 },
  });
  assert.equal(dupErr.statusCode, 409);

  // Non-overlapping surgery 3 can reuse the 2 units -> 201
  const r3 = await requestJson(server, 'POST', '/api/equipment/reservations', {
    token: otToken,
    body: { surgeryId: 3, equipmentId: 1, quantity: 2 },
  });
  assert.equal(r3.statusCode, 201);

  // Release reservation -> 200
  const rel = await requestJson(server, 'POST', '/api/equipment/reservations/1/release', {
    token: otToken,
  });
  assert.equal(rel.statusCode, 200);
  assert.equal(rel.body.data.status, 'released');
});
