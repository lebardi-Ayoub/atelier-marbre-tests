const STATUTS = ['NOUVELLE', 'EN_COURS', 'RESOLUE', 'CLOTUREE'];

const TRANSITIONS_AUTORISEES = {
  NOUVELLE: ['EN_COURS'],
  EN_COURS: ['RESOLUE'],
  RESOLUE: ['CLOTUREE'],
  CLOTUREE: [],
};

function validateTitre(titre) {
  if (typeof titre !== 'string') return { valide: false, erreur: 'Le titre doit etre une chaine' };
  const len = titre.trim().length;
  if (len < 5) return { valide: false, erreur: 'Le titre doit comporter au moins 5 caracteres' };
  if (len > 100) return { valide: false, erreur: 'Le titre doit comporter au plus 100 caracteres' };
  return { valide: true };
}

function validateDescription(description) {
  if (typeof description !== 'string') return { valide: false, erreur: 'La description doit etre une chaine' };
  const len = description.trim().length;
  if (len < 10) return { valide: false, erreur: 'La description doit comporter au moins 10 caracteres' };
  if (len > 1000) return { valide: false, erreur: 'La description doit comporter au plus 1000 caracteres' };
  return { valide: true };
}

function statutInitial() {
  return 'NOUVELLE';
}

function transitionAutorisee(statutActuel, nouveauStatut) {
  if (!STATUTS.includes(statutActuel)) return false;
  if (!STATUTS.includes(nouveauStatut)) return false;
  return TRANSITIONS_AUTORISEES[statutActuel].includes(nouveauStatut);
}

function peutModifier(statut) {
  return statut !== 'CLOTUREE';
}

module.exports = {
  STATUTS,
  TRANSITIONS_AUTORISEES,
  validateTitre,
  validateDescription,
  statutInitial,
  transitionAutorisee,
  peutModifier,
};