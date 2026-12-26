const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const userRepository = require('../repositories/userRepository');

const BCRYPT_ROUNDS = 12;
const INVALID_CREDENTIALS_MSG = 'Invalid email or password';

function getJwtSecret() {
  if (!env.jwt.secret) {
    throw new AppError('JWT secret is not configured on the server', 500);
  }
  return env.jwt.secret;
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);

  if (!user || !user.is_active) {
    throw new AppError(INVALID_CREDENTIALS_MSG, 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw new AppError(INVALID_CREDENTIALS_MSG, 401);
  }

  const token = jwt.sign(
    {
      sub: user.user_id,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: env.jwt.expiresIn },
  );

  return {
    token,
    user: {
      id: user.user_id,
      username: user.username,
      role: user.role,
    },
  };
}

async function getCurrentUser(userId) {
  const user = await userRepository.findById(userId);
  if (!user || !user.is_active) {
    throw new AppError('Authenticated user not found or inactive', 401);
  }
  return {
    id: user.user_id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

async function createUser({ username, email, password, role }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new AppError('A user with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const created = await userRepository.createUser({
    username,
    email,
    passwordHash,
    role,
  });

  return {
    id: created.user_id,
    username: created.username,
    email: created.email,
    role: created.role,
  };
}

module.exports = {
  login,
  getCurrentUser,
  createUser,
  BCRYPT_ROUNDS,
};
