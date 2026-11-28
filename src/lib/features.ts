// lib/features.ts — Fonctionnalités activables par variable d'environnement
//
// Paiements (forfaits, abonnements, déblocage du contact payant, Paiements & reçus, admin
// Paiements) : en attente pour la première version publique. Le code et les parcours restent
// en place ; pour les réactiver, passer NEXT_PUBLIC_PAYMENTS_ENABLED=true puis rebuilder.

/** Parcours de paiement visibles (désactivés tant que la variable ne vaut pas `true`). */
export const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === 'true';
