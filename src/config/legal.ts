/**
 * Informations légales de l'éditeur, utilisées par les pages Mentions légales, Conditions d'utilisation
 * et Politique de confidentialité. À COMPLÉTER avant la mise en ligne : un champ vide s'affiche
 * « [à compléter] » sur le site.
 *
 * Ces textes ont été rédigés à partir du fonctionnement réel de l'application ; faites-les relire par
 * un juriste (droit camerounais) avant publication.
 */
export const LEGAL = {
  /** Nom commercial du service */
  brand: 'LudraHome',
  /** Raison sociale de la société qui exploite le site (ex. « LUDRA SARL ») */
  operator: '',
  /** Forme juridique et capital (ex. « SARL au capital de 1 000 000 FCFA ») */
  legalForm: '',
  /** Numéro au Registre du commerce et du crédit mobilier */
  rccm: '',
  /** Numéro d'identifiant unique (NIU) */
  niu: '',
  /** Adresse du siège (rue / quartier, ville, Cameroun) */
  address: '',
  /** Adresse email de contact (support et demandes sur les données personnelles) */
  email: '',
  /** Téléphone de contact */
  phone: '',
  /** Nom du directeur de la publication (le représentant légal en général) */
  publicationDirector: '',
  /** Ville des tribunaux compétents (ex. « Yaoundé ») */
  courtsCity: '',
  /** Date de dernière mise à jour des textes (AAAA-MM-JJ) */
  updatedAt: '2026-12-09',
  /** Adresse du site */
  website: 'https://www.ludra-home.com',
} as const;

export type LegalKey = keyof typeof LEGAL;
