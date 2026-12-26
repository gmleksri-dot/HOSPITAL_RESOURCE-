process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-key-for-unit-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');
const userRepository = require('../src/repositories/userRepository');
const app = require('../src/app');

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

test('Auth suite — login, /me, RBAC, and error cases', async (t) => {
  const demoPassword = 'TestPassword123!';
  const passwordHash = await bcrypt.hash(demoPassword, 4);

  const mockAdmin = {
    user_id: 1,
    username: 'Demo Admin',
    email: 'admin@mediresource.demo',
    password_hash: passwordHash,
    role: 'admin',
    is_active: 1,
  };

  const mockNurse = {
    user_id: 2,
    username: 'Demo Nurse',
    email: 'nurse@mediresource.demo',
    password_hash: passwordHash,
    role: 'nurse',
    is_active: 1,
  };

  const origFindByEmail = userRepository.findByEmail;
  const origFindById = userRepository.findById;

  userRepository.findByEmail = async (email) => {
    if (email === mockAdmin.email) return mockAdmin;
    if (email === mockNurse.email) return mockNurse;
    return null;
  };
  userRepository.findById = async (id) => {
    if (id === 1) return mockAdmin;
    if (id === 2) return mockNurse;
    return null;
  };

  const server = app.listen(0);
  t.after(() => {
    userRepository.findByEmail = origFindByEmail;
    userRepository.findById = origFindById;
    server.close();
  });

  // 1. Successful login
  const loginRes = await requestJson(server, 'POST', '/api/auth/login', {
    body: { email: mockAdmin.email, password: demoPassword },
  });
  assert.equal(loginRes.statusCode, 200);
  assert.equal(loginRes.body.success, true);
  assert.equal(typeof loginRes.body.data.token, 'string');
  assert.equal(loginRes.body.data.user.role, 'admin');
  assert.equal('password_hash' in loginRes.body.data.user, false);

  const adminToken = loginRes.body.data.token;

  // 2. Invalid password (generic message)
  const badPw = await requestJson(server, 'POST', '/api/auth/login', {
    body: { email: mockAdmin.email, password: 'WrongPassword!' },
  });
  assert.equal(badPw.statusCode, 401);
  assert.equal(badPw.body.message, 'Invalid email or password');

  // 3. Unknown email (same generic message)
  const unknownEmail = await requestJson(server, 'POST', '/api/auth/login', {
    body: { email: 'nobody@mediresource.demo', password: demoPassword },
  });
  assert.equal(unknownEmail.statusCode, 401);
  assert.equal(unknownEmail.body.message, 'Invalid email or password');

  // 4. GET /api/auth/me with valid token
  const meRes = await requestJson(server, 'GET', '/api/auth/me', {
    token: adminToken,
  });
  assert.equal(meRes.statusCode, 200);
  assert.equal(meRes.body.data.user.id, 1);
  assert.equal('password_hash' in meRes.body.data.user, false);

  // 5. Missing token
  const missingToken = await requestJson(server, 'GET', '/api/auth/me');
  assert.equal(missingToken.statusCode, 401);

  // 6. Invalid token
  const invalidToken = await requestJson(server, 'GET', '/api/auth/me', {
    token: 'not.a.valid.jwt',
  });
  assert.equal(invalidToken.statusCode, 401);

  // 7. Unauthorized role (nurse attempting admin-only POST /api/auth/users)
  const nurseLogin = await requestJson(server, 'POST', '/api/auth/login', {
    body: { email: mockNurse.email, password: demoPassword },
  });
  const forbidden = await requestJson(server, 'POST', '/api/auth/users', {
    token: nurseLogin.body.data.token,
    body: {
      username: 'New User',
      email: 'new@mediresource.demo',
      password: 'StrongPassword123',
      role: 'doctor',
    },
  });
  assert.equal(forbidden.statusCode, 403);
});
