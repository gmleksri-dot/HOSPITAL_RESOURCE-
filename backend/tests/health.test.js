const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');

function makeRequest(server, path) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    http
      .get(`http://127.0.0.1:${port}${path}`, (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(body) });
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', reject);
  });
}

test('GET /api/health returns 200 and expected service payload', async () => {
  const server = app.listen(0);
  try {
    const res = await makeRequest(server, '/api/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, 'MediResource API is running');
    assert.deepEqual(res.body.data, {
      service: 'mediresource-backend',
      status: 'ok',
    });
  } finally {
    server.close();
  }
});

test('GET /api/unknown-route returns 404 JSON error', async () => {
  const server = app.listen(0);
  try {
    const res = await makeRequest(server, '/api/unknown-route');
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/i);
  } finally {
    server.close();
  }
});
