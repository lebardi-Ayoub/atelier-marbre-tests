const Database = require('better-sqlite3');

function createDatabase() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE reclamations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titre TEXT NOT NULL CHECK(length(titre) BETWEEN 5 AND 100),
      description TEXT NOT NULL CHECK(length(description) BETWEEN 10 AND 1000),
      statut TEXT NOT NULL DEFAULT 'NOUVELLE',
      client_id INTEGER NOT NULL
    );
    CREATE TABLE utilisateurs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL
    );
  `);
  return db;
}

module.exports = { createDatabase };