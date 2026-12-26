const morgan = require('morgan');
const env = require('../config/env');

function requestLogger() {
  return morgan(env.nodeEnv === 'production' ? 'combined' : 'dev');
}

module.exports = requestLogger;
