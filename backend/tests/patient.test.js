process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const patientRepository = require('../src/repositories/patientRepository');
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

test('Patient API suite — CRUD, search, pagination, validation, auth', async (t) => {
  const store = [
    {
      patientId: 1,
      patientCode: 'PAT-0001',
      fullName: 'Aarav Mehta',
      age: 34,
      gender: 'Male',
      phone: '9000000001',
      department: 'Emergency',
      status: 'registered',
    },
    {
      patientId: 2,
      patientCode: 'PAT-0002',
      fullName: 'Sophia Patel',
      age: 29,
      gender: 'Female',
      phone: '9000000002',
      department: 'Cardiology',
      status: 'admitted',
    },
  ];

  const origList = patientRepository.list;
  const origFindById = patientRepository.findById;
  const origCreate = patientRepository.create;
  const origUpdate = patientRepository.update;
  const origStats = patientRepository.getStats;

  patientRepository.list = async ({ page, limit, search, department, status }) => {
    const filtered = store.filter((p) => {
      const mSearch =
        !search ||
        p.fullName.toLowerCase().includes(search.toLowerCase()) ||
        p.patientCode.toLowerCase().includes(search.toLowerCase());
      const mDept = !department || p.department === department;
      const mStatus = !status || p.status === status;
      return mSearch && mDept && mStatus;
    });
    const start = (page - 1) * limit;
    return {
      patients: filtered.slice(start, start + limit),
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
      },
    };
  };
  patientRepository.findById = async (id) =>
    store.find((p) => p.patientId === id) || null;
  patientRepository.create = async (payload) => {
    const id = store.length + 1;
    const record = {
      patientId: id,
      patientCode: `PAT-${String(id).padStart(4, '0')}`,
      fullName: payload.fullName,
      age: payload.age ?? null,
      gender: payload.gender ?? null,
      phone: payload.phone ?? null,
      department: payload.department ?? null,
      status: 'registered',
    };
    store.push(record);
    return {
      patientId: record.patientId,
      patientCode: record.patientCode,
      fullName: record.fullName,
      status: record.status,
    };
  };
  patientRepository.update = async (id, payload) => {
    const target = store.find((p) => p.patientId === id);
    Object.assign(target, payload);
    return target;
  };
  patientRepository.getStats = async () => ({
    total: store.length,
    registered: store.filter((p) => p.status === 'registered').length,
    admitted: store.filter((p) => p.status === 'admitted').length,
    underObservation: 0,
    discharged: 0,
  });

  const server = app.listen(0);
  const adminToken = makeToken('admin');
  const doctorToken = makeToken('doctor');

  t.after(() => {
    patientRepository.list = origList;
    patientRepository.findById = origFindById;
    patientRepository.create = origCreate;
    patientRepository.update = origUpdate;
    patientRepository.getStats = origStats;
    server.close();
  });

  // Unauthorized without token
  const unauth = await requestJson(server, 'GET', '/api/patients');
  assert.equal(unauth.statusCode, 401);

  // Doctor cannot create (403)
  const forbidden = await requestJson(server, 'POST', '/api/patients', {
    token: doctorToken,
    body: { fullName: 'Blocked Patient', age: 40 },
  });
  assert.equal(forbidden.statusCode, 403);

  // Register patient
  const created = await requestJson(server, 'POST', '/api/patients', {
    token: adminToken,
    body: {
      fullName: 'Demo Patient',
      age: 35,
      gender: 'Female',
      phone: '9000000009',
      department: 'Emergency',
    },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.data.patientCode, 'PAT-0003');

  // Invalid age
  const badAge = await requestJson(server, 'POST', '/api/patients', {
    token: adminToken,
    body: { fullName: 'Invalid Age', age: 200 },
  });
  assert.equal(badAge.statusCode, 400);

  // Missing name
  const missingName = await requestJson(server, 'POST', '/api/patients', {
    token: adminToken,
    body: { age: 25 },
  });
  assert.equal(missingName.statusCode, 400);

  // Fetch all + pagination
  const listRes = await requestJson(server, 'GET', '/api/patients?page=1&limit=2', {
    token: doctorToken,
  });
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.data.patients.length, 2);
  assert.equal(listRes.body.data.pagination.total, 3);
  assert.equal(listRes.body.data.pagination.totalPages, 2);

  // Search
  const searchRes = await requestJson(server, 'GET', '/api/patients?search=Sophia', {
    token: doctorToken,
  });
  assert.equal(searchRes.statusCode, 200);
  assert.equal(searchRes.body.data.patients.length, 1);

  // Stats route (must not be swallowed by /:id)
  const statsRes = await requestJson(server, 'GET', '/api/patients/stats', {
    token: doctorToken,
  });
  assert.equal(statsRes.statusCode, 200);
  assert.equal(statsRes.body.data.total, 3);

  // Fetch by ID & 404
  const getOne = await requestJson(server, 'GET', '/api/patients/1', {
    token: doctorToken,
  });
  assert.equal(getOne.statusCode, 200);
  assert.equal(getOne.body.data.patientCode, 'PAT-0001');

  const notFound = await requestJson(server, 'GET', '/api/patients/999', {
    token: doctorToken,
  });
  assert.equal(notFound.statusCode, 404);

  // Update
  const updated = await requestJson(server, 'PATCH', '/api/patients/1', {
    token: adminToken,
    body: { status: 'admitted' },
  });
  assert.equal(updated.statusCode, 200);
  assert.equal(updated.body.data.status, 'admitted');
});
