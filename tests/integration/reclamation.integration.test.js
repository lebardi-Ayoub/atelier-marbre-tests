const { createDatabase } = require('../../lib/database');

describe('Integration - Reclamations (SQLite)', () => {
  let db;

  beforeEach(() => {
    db = createDatabase();
    db.prepare("INSERT INTO utilisateurs (email, role) VALUES (?, ?)").run('client@test.com', 'CLIENT');
  });

  afterEach(() => {
    db.close();
  });

  test('TI-01 : insertion et lecture d une reclamation valide (CRUD)', () => {
    const stmt = db.prepare('INSERT INTO reclamations (titre, description, client_id) VALUES (?, ?, ?)');
    const info = stmt.run('Probleme de facture', 'Je constate une erreur sur ma facture de janvier', 1);
    expect(info.changes).toBe(1);

    const row = db.prepare('SELECT * FROM reclamations WHERE id = ?').get(info.lastInsertRowid);
    expect(row.titre).toBe('Probleme de facture');
    expect(row.statut).toBe('NOUVELLE');
    expect(row.client_id).toBe(1);
  });

  test('TI-02 : contrainte d integrite - titre trop court rejete par la BDD', () => {
    const stmt = db.prepare('INSERT INTO reclamations (titre, description, client_id) VALUES (?, ?, ?)');
    expect(() => {
      stmt.run('abcd', 'Description suffisamment longue pour passer', 1);
    }).toThrow(/CHECK constraint failed/);
  });

  test('TI-03 : contrainte unicite - email utilisateur unique', () => {
    const stmt = db.prepare('INSERT INTO utilisateurs (email, role) VALUES (?, ?)');
    expect(() => {
      stmt.run('client@test.com', 'AGENT');
    }).toThrow(/UNIQUE constraint failed/);
  });
});