// Titres d'onglet : les pages déclarent leur titre en français (metadata Next, rendu serveur).
// En anglais, on remplace ce titre côté navigateur par sa traduction (titles.<clé> dans translate.json).
import i18n, { currentLanguage } from '@/language/i18n';

const SUFFIX = ' · LudraHome';

/** Titre français (sans le suffixe « · LudraHome ») → clé de traduction. */
const KEYS: Record<string, string> = {
  'LudraHome': 'home', 'Abonnements': 'subscriptions', 'Abonnements candidats': 'candidatePlans',
  'Aide & contact': 'help', 'Annonce': 'listing', 'À propos': 'about', 'Autres services': 'services', 'Avis & réputation': 'reviews',
  'Avis & signalements': 'adminReports', 'Back-office': 'backoffice', 'Certification': 'certification', 'Politique de confidentialité': 'privacy', "Conditions d'utilisation": 'terms', 'Mentions légales': 'legalNotice', 'Compléter mon profil': 'completeProfile', 'Compte archivé': 'archivedAccount', 'Favoris': 'favorites',
  'Forfaits recruteurs': 'recruiterPlans', 'Immobilier': 'realEstate', 'Ma shortlist': 'shortlist', 'Mes annonces': 'myItems',
  'Mes avis': 'myReviews', 'Messages': 'messages', 'Modération des annonces': 'adminListings', 'Mon compte': 'account',
  'Notifications': 'notifications', 'Page introuvable': 'notFound', 'Paiements': 'payments', 'Paiements (admin)': 'adminPayments',
  'Paramètres': 'settings', 'Paramètres produit': 'adminSettings', 'Placement du personnel': 'personnel', 'Prestataire': 'provider',
  'Prestataires': 'providers', 'Preuves': 'proofs', 'Profil candidat': 'candidate', 'Publier une offre': 'publish',
  'Recherche': 'search', 'Reçu de paiement': 'receipt', 'Utilisateurs': 'users', 'Vérifications': 'verifications',
};

let original = '';
let applying = false;

/** Traduit le titre courant ; `fromDom` = le titre vient d'être posé par Next (donc en français). */
function apply(fromDom: boolean) {
  if (applying) return;
  if (fromDom) original = document.title;
  if (!original) original = document.title;
  const base = original.endsWith(SUFFIX) ? original.slice(0, -SUFFIX.length) : original;
  const key = KEYS[base];
  const next = currentLanguage() === 'en' && key ? `${i18n.t(`titles.${key}`)}${original.endsWith(SUFFIX) ? SUFFIX : ''}` : original;
  if (document.title !== next) { applying = true; document.title = next; applying = false; }
}

/** Surveille le titre (navigation) et la langue ; renvoie la fonction d'arrêt. */
export function watchPageTitle(): () => void {
  apply(true);
  const observer = new MutationObserver(() => apply(true));
  observer.observe(document.head, { subtree: true, childList: true, characterData: true });
  const onLang = () => apply(false);
  i18n.on('languageChanged', onLang);
  return () => { observer.disconnect(); i18n.off('languageChanged', onLang); };
}
