const {
  validateTitre,
  validateDescription,
  statutInitial,
  transitionAutorisee,
  peutModifier,
} = require('../../lib/reclamationValidator');

describe('Regles metier - Reclamation', () => {

  describe('Titre (5 a 100 caracteres)', () => {
    test('titre de 4 caracteres rejete', () => {
      expect(validateTitre('abcd').valide).toBe(false);
    });
    test('titre de 5 caracteres accepte', () => {
      expect(validateTitre('abcde').valide).toBe(true);
    });
    test('titre de 100 caracteres accepte', () => {
      expect(validateTitre('a'.repeat(100)).valide).toBe(true);
    });
    test('titre de 101 caracteres rejete', () => {
      expect(validateTitre('a'.repeat(101)).valide).toBe(false);
    });
  });

  describe('Description (10 a 1000 caracteres)', () => {
    test('description de 9 caracteres rejetee', () => {
      expect(validateDescription('a'.repeat(9)).valide).toBe(false);
    });
    test('description de 10 caracteres acceptee', () => {
      expect(validateDescription('a'.repeat(10)).valide).toBe(true);
    });
    test('description de 1000 caracteres acceptee', () => {
      expect(validateDescription('a'.repeat(1000)).valide).toBe(true);
    });
    test('description de 1001 caracteres rejetee', () => {
      expect(validateDescription('a'.repeat(1001)).valide).toBe(false);
    });
  });

  describe('Statut initial', () => {
    test('une reclamation est creee au statut NOUVELLE', () => {
      expect(statutInitial()).toBe('NOUVELLE');
    });
  });

  describe('Transitions autorisees', () => {
    test('NOUVELLE vers EN_COURS autorisee', () => {
      expect(transitionAutorisee('NOUVELLE', 'EN_COURS')).toBe(true);
    });
    test('EN_COURS vers RESOLUE autorisee', () => {
      expect(transitionAutorisee('EN_COURS', 'RESOLUE')).toBe(true);
    });
    test('RESOLUE vers CLOTUREE autorisee', () => {
      expect(transitionAutorisee('RESOLUE', 'CLOTUREE')).toBe(true);
    });
    test('NOUVELLE vers RESOLUE interdite', () => {
      expect(transitionAutorisee('NOUVELLE', 'RESOLUE')).toBe(false);
    });
    test('CLOTUREE vers EN_COURS interdite', () => {
      expect(transitionAutorisee('CLOTUREE', 'EN_COURS')).toBe(false);
    });
  });

  describe('Modification selon statut', () => {
    test('une reclamation CLOTUREE ne peut plus etre modifiee', () => {
      expect(peutModifier('CLOTUREE')).toBe(false);
    });
    test('une reclamation EN_COURS peut etre modifiee', () => {
      expect(peutModifier('EN_COURS')).toBe(true);
    });
  });

});