const { Pool } = require('pg');
const logger = require('./logger');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'myuser',
  password: process.env.DB_PASSWORD || 'mypassword',
  database: process.env.DB_NAME || 'ordersdb',
  port: process.env.DB_PORT || 5432,
});

const connectDb = async () => {
  logger.info("db.connecting", { host: process.env.DB_HOST || 'localhost', database: process.env.DB_NAME || 'ordersdb' });
  try {
    await pool.query('SELECT NOW()');
    logger.info("db.connected");
  } catch (err) {
    logger.error("db.connection_failed", { error: err.message });
    logger.warn("db.retry_scheduled");
  }
};

const queryDb = async (text, params, reqLog) => {
  const log = reqLog || logger;
  log.debug("db.query.start", { query: text });
  try {
    const res = await pool.query(text, params);
    log.debug("db.query.finished", { rowCount: res.rowCount });
    return res;
  } catch (err) {
    log.error("db.query.failed", { query: text, error: err.message });
    throw err;
  }
};

module.exports = { connectDb, queryDb, pool };

