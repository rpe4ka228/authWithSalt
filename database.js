const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "db",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "secret123",
  database: process.env.DB_NAME || "authdb",
});

// Инициализация БД: создаём таблицу при старте
async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Таблица users готова");
  } catch (err) {
    console.error("Ошибка инициализации БД:", err.message);
  } finally {
    client.release();
  }
}

const dbGet = async (sql, params = []) => {
  const result = await pool.query(sql, params);
  return result.rows[0] || null;
};

const dbRun = async (sql, params = []) => {
  const result = await pool.query(sql, params);
  return result.rowCount;
};

module.exports = { initDb, dbGet, dbRun };