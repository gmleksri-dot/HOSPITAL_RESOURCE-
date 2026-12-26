process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const AppError = require('../src/utils/AppError');
const doctorRepository = require('../src/repositories/doctorRepository');
const app = require('../src/app');

function makeToken(role = 'admin') {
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

test('Doctor & Shift API suite — CRUD, filters, shift overlap, RBAC', async (t) => {
  const doctors = [
    {
      doctorId: 1,
      doctorCode: 'DOC-0001',
      fullName: 'Dr. Kavita Rao',
      specialization: 'Emergency Medicine',
      department: 'Emergency',
      availability: 'available',
    },
  ];
  const shifts = [];

  const origList = doctorRepository.list;
  const origFindById = doctorRepository.findById;
  const origCreate = doctorRepository.create;
  const origUpdate = doctorRepository.update;
  const origListShifts = doctorRepository.listShifts;
  const origCreateShift = doctorRepository.createShift;

  doctorRepository.list = async ({ page, limit, search, availability }) => {
    const filtered = doctors.filter((d) => {
      const mSearch =
        !search ||
        d.fullName.toLowerCase().includes(search.toLowerCase()) ||
        d.doctorCode.toLowerCase().includes(search.toLowerCase());
      const mAvail = !availability || d.availability === availability;
      return mSearch && mAvail;
    });
    return {
      doctors: filtered.slice((page - 1) * limit, page * limit),
      pagination: { page, limit, total: filtered.length, totalPages: 1 },
    };
  };
  doctorRepository.findById = async (id) =>
    doctors.find((d) => d.doctorId === id) || null;
  doctorRepository.create = async (payload) => {
    const id = doctors.length + 1;
    const rec = { doctorId: id, doctorCode: `DOC-${String(id).padStart(4, '0')}`, ...payload };
    doctors.push(rec);
    return rec;
  };
  doctorRepository.update = async (id, payload) => {
    const doc = doctors.find((d) => d.doctorId === id);
    Object.assign(doc, payload);
    return doc;
  };
  doctorRepository.listShifts = async (doctorId) =>
    shifts.filter((s) => s.doctorId === doctorId);
  doctorRepository.createShift = async (doctorId, { startTime, endTime }) => {
    const sStart = new Date(startTime).getTime();
    const sEnd = new Date(endTime).getTime();
    const overlap = shifts.find(
      (s) =>
        s.doctorId === doctorId &&
        new Date(s.startTime).getTime() < sEnd &&
        new Date(s.endTime).getTime() > sStart,
    );
    if (overlap) {
      throw new AppError('Doctor already has an overlapping active shift', 409);
    }
    const created = {
      shiftId: shifts.length + 1,
      doctorId,
      startTime,
      endTime,
      status: 'scheduled',
    };
    shifts.push(created);
    return created;
  };

  const server = app.listen(0);
  const adminToken = makeToken('admin');
  const nurseToken = makeToken('nurse');

  t.after(() => {
    doctorRepository.list = origList;
    doctorRepository.findById = origFindById;
    doctorRepository.create = origCreate;
    doctorRepository.update = origUpdate;
    doctorRepository.listShifts = origListShifts;
    doctorRepository.createShift = origCreateShift;
    server.close();
  });

  // Create doctor (admin)
  const created = await requestJson(server, 'POST', '/api/doctors', {
    token: adminToken,
    body: {
      fullName: 'Dr. Demo Kumar',
      specialization: 'General Surgery',
      department: 'Operation Theatre',
      availability: 'available',
    },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.data.doctorCode, 'DOC-0002');

  // Nurse cannot create doctor (403)
  const forbidden = await requestJson(server, 'POST', '/api/doctors', {
    token: nurseToken,
    body: { fullName: 'Dr. Blocked' },
  });
  assert.equal(forbidden.statusCode, 403);

  // Filter by availability & search
  const listRes = await requestJson(
    server,
    'GET',
    '/api/doctors?search=Kumar&availability=available',
    { token: nurseToken },
  );
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.data.doctors.length, 1);

  // Add valid shift
  const shift1 = await requestJson(server, 'POST', '/api/doctors/1/shifts', {
    token: adminToken,
    body: {
      startTime: '2026-12-28 09:00:00',
      endTime: '2026-12-28 17:00:00',
    },
  });
  assert.equal(shift1.statusCode, 201);

  // Overlapping shift rejected (409)
  const shiftOverlap = await requestJson(server, 'POST', '/api/doctors/1/shifts', {
    token: adminToken,
    body: {
      startTime: '2026-12-28 15:00:00',
      endTime: '2026-12-28 19:00:00',
    },
  });
  assert.equal(shiftOverlap.statusCode, 409);

  // Invalid time range rejected (400)
  const badShift = await requestJson(server, 'POST', '/api/doctors/1/shifts', {
    token: adminToken,
    body: {
      startTime: '2026-12-29 17:00:00',
      endTime: '2026-12-29 09:00:00',
    },
  });
  assert.equal(badShift.statusCode, 400);

  // List shifts
  const listShifts = await requestJson(server, 'GET', '/api/doctors/1/shifts', {
    token: nurseToken,
  });
  assert.equal(listShifts.statusCode, 200);
  assert.equal(listShifts.body.data.shifts.length, 1);
});
