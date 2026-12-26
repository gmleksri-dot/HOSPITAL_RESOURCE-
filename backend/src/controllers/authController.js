const authService = require('../services/authService');
const { sendSuccess } = require('../utils/apiResponse');

async function login(req, res) {
  const result = await authService.login({
    email: req.body.email,
    password: req.body.password,
  });
  return sendSuccess(res, 'Login successful', result, 200);
}

async function me(req, res) {
  const user = await authService.getCurrentUser(req.user.id);
  return sendSuccess(res, 'Authenticated user retrieved', { user }, 200);
}

async function createUser(req, res) {
  const user = await authService.createUser({
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    role: req.body.role,
  });
  return sendSuccess(res, 'User created successfully', { user }, 201);
}

module.exports = {
  login,
  me,
  createUser,
};
