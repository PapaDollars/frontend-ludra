import type { LegalTexts } from './types';

/** Textes juridiques en français (langue de référence). */
export const legalFr: LegalTexts = {
  ui: {
    updated: 'Dernière mise à jour :',
    toc: 'Sommaire',
    missing: '[à compléter]',
    otherDocs: 'Voir aussi',
    contact: 'Une question ? Écrivez-nous à {{email}}.',
  },
  docs: {
    // ─────────────────────────────────────────────────────────────────────────
    privacy: {
      title: 'Politique de confidentialité',
      intro: [
        '{{brand}} est une plateforme camerounaise qui met en relation des personnes autour de trois univers : l’immobilier (location et vente), le placement du personnel (candidats et recruteurs) et les autres services (prestataires). Cette politique explique quelles données personnelles nous traitons, pourquoi, avec qui nous les partageons et quels sont vos droits.',
        'Elle s’applique au site {{website}} et à l’application installable LudraHome. Elle est établie conformément à la loi n° 2024/017 du 23 décembre 2024 relative à la protection des données à caractère personnel au Cameroun et à la loi n° 2010/012 du 21 décembre 2010 relative à la cybersécurité et à la cybercriminalité.',
      ],
      sections: [
        {
          id: 'responsable',
          title: '1. Responsable du traitement',
          blocks: [
            'Le responsable du traitement est {{operator}}, {{legalForm}}, dont le siège est situé {{address}} (RCCM : {{rccm}}, NIU : {{niu}}).',
            'Pour toute question relative à vos données ou pour exercer vos droits : {{email}}.',
          ],
        },
        {
          id: 'donnees',
          title: '2. Données que nous collectons',
          blocks: [
            'Nous ne collectons que les données utiles au fonctionnement du service :',
            {
              list: [
                'Compte : nom, adresse email, numéro de téléphone, numéro WhatsApp (facultatif), ville, photo de profil (facultative), mot de passe (conservé uniquement sous forme chiffrée et irréversible), rôle (utilisateur, propriétaire, agent, candidat, recruteur, prestataire).',
                'Connexion avec Google (si vous la choisissez) : identifiant de votre compte Google, nom, adresse email vérifiée et photo de profil, transmis par Google. Nous ne recevons jamais votre mot de passe Google.',
                'Contenus publiés : annonces immobilières, offres de services, profils candidats et offres d’emploi, avec les textes, prix, ville, quartier et photos que vous ajoutez.',
                'Messagerie : messages et images échangés entre utilisateurs, date et état de lecture.',
                'Certification et justificatifs (lorsque vous demandez un badge) : pièce d’identité, carte professionnelle, mandat, justificatif lié à un bien, licence d’exercice, et, si vous l’acceptez, la position géographique d’un bien.',
                'Activité sur la plateforme : favoris, recherches enregistrées et alertes, avis, signalements, notifications reçues, préférences de notification et de langue.',
                'Données techniques : sessions de connexion (type d’appareil et de navigateur), adresse IP utilisée de façon temporaire pour la sécurité (limitation des abus), abonnement aux notifications push de votre appareil, journaux techniques et d’administration.',
              ],
            },
            'Nous ne demandons jamais et vous ne devez pas publier de données dites sensibles (santé, religion, origine ethnique, opinions politiques, situation familiale…). Les profils candidats n’affichent ni téléphone, ni email, ni adresse, ni âge.',
          ],
        },
        {
          id: 'finalites',
          title: '3. Pourquoi nous utilisons vos données',
          blocks: [
            {
              list: [
                'Créer et gérer votre compte, vous connecter et sécuriser votre session (exécution du service).',
                'Publier, afficher et rechercher les annonces, profils et offres (exécution du service).',
                'Permettre la mise en relation et la messagerie entre utilisateurs (exécution du service).',
                'Vous envoyer les codes de vérification, les emails de réinitialisation de mot de passe et les notifications que vous avez choisies (exécution du service et consentement pour les notifications push).',
                'Vérifier les justificatifs et attribuer les badges de certification (exécution du service, à votre demande).',
                'Modérer les contenus, traiter les signalements, prévenir la fraude et les arnaques, et assurer la sécurité de la plateforme (intérêt légitime).',
                'Traduire automatiquement les contenus publiés pour les utilisateurs qui consultent le site dans une autre langue (intérêt légitime).',
                'Répondre à nos obligations légales et aux demandes des autorités compétentes (obligation légale).',
              ],
            },
            'Nous ne vendons pas vos données et nous ne les utilisons pas pour de la publicité ciblée. Nous n’utilisons aucun outil de mesure d’audience publicitaire.',
          ],
        },
        {
          id: 'visibilite',
          title: '4. Ce qui est visible par les autres utilisateurs',
          blocks: [
            {
              list: [
                'Publiquement : votre nom, votre photo, votre ville, vos badges, vos annonces et offres publiées, et les avis vous concernant.',
                'Jamais publiquement : votre adresse email, votre numéro de téléphone, vos justificatifs de certification et la position exacte d’un bien.',
                'Dans la messagerie : vos messages ne sont visibles que par votre interlocuteur. Pour votre sécurité, les numéros de téléphone et liens externes saisis dans les messages sont masqués ou retirés automatiquement, et les images sont contrôlées.',
              ],
            },
          ],
        },
        {
          id: 'destinataires',
          title: '5. Qui reçoit vos données',
          blocks: [
            'Vos données sont accessibles à l’équipe {{brand}} habilitée (support, modération, vérification), dans la limite de ce qui est nécessaire à sa mission. Elles sont aussi traitées par nos prestataires techniques, qui agissent uniquement sur nos instructions :',
            {
              list: [
                'Vercel Inc. (hébergement du site) ;',
                'Render Services, Inc. (hébergement du serveur de l’application) ;',
                'Google LLC – Firebase / Google Cloud (base de données), Google Cloud Translation (traduction automatique des contenus publiés) et Google Identity Services (connexion avec Google, si vous la choisissez) ;',
                'Cloudinary (stockage et affichage des photos) ;',
                'Brevo (envoi des emails : codes de vérification, réinitialisation du mot de passe) ;',
                'les services de notification de votre navigateur ou de votre téléphone (Google, Apple, Mozilla, Samsung…) pour acheminer les notifications push.',
              ],
            },
            'Nous pouvons communiquer des données aux autorités administratives ou judiciaires lorsque la loi l’exige.',
          ],
        },
        {
          id: 'transferts',
          title: '6. Transferts hors du Cameroun',
          blocks: [
            'Certains de nos prestataires stockent ou traitent des données en dehors du Cameroun (notamment aux États-Unis et dans l’Union européenne). Nous choisissons des prestataires reconnus qui appliquent des mesures de sécurité et de confidentialité appropriées, et nous limitons les données transmises à ce qui est strictement nécessaire.',
          ],
        },
        {
          id: 'conservation',
          title: '7. Durée de conservation',
          blocks: [
            {
              list: [
                'Compte et contenus publiés : tant que votre compte est actif.',
                'Demande de suppression (Paramètres) : votre compte reste utilisable 72 heures ; vous reconnecter pendant ce délai annule la demande.',
                'Ensuite, le compte est archivé : vos annonces, services et profil ne sont plus visibles et personne ne peut plus vous écrire, mais rien n’est effacé. Vous pouvez le réactiver à tout moment en vous reconnectant.',
                'Suppression définitive (depuis un compte archivé) : toutes vos données sont effacées automatiquement 30 jours après votre demande, photos comprises ; vous pouvez l’annuler pendant ce délai. Vos conversations restent chez vos interlocuteurs, sous le nom « Utilisateur supprimé » et sans vos images. Seules les données que la loi nous oblige à conserver sont gardées.',
                'Codes de vérification : 10 minutes. Liens de réinitialisation du mot de passe : 1 heure.',
                'Justificatifs de certification : le temps de la vérification puis tant que le badge est actif.',
                'Adresses IP utilisées pour la sécurité : quelques minutes, en mémoire uniquement.',
                'Journaux de sécurité et d’administration : la durée nécessaire à la sécurité du service et au traitement d’éventuels litiges.',
              ],
            },
          ],
        },
        {
          id: 'cookies',
          title: '8. Cookies et stockage sur votre appareil',
          blocks: [
            'Nous utilisons uniquement des cookies et éléments de stockage nécessaires au fonctionnement du service, qui ne demandent pas de consentement :',
            {
              list: [
                'cookies de session de connexion (garder votre compte connecté et protéger les formulaires) ;',
                'stockage local du navigateur : jetons de connexion, langue choisie, choix concernant l’installation de l’application et les notifications ;',
                'service worker : permet d’installer l’application et de recevoir les notifications push. Aucune page n’est mise en cache pour suivre votre activité.',
              ],
            },
            'Si vous utilisez la connexion avec Google, Google peut déposer ses propres cookies lors de cette connexion, selon sa propre politique de confidentialité.',
          ],
        },
        {
          id: 'droits',
          title: '9. Vos droits',
          blocks: [
            'Conformément à la loi, vous disposez d’un droit d’accès, de rectification, d’effacement et d’opposition, ainsi que du droit de retirer votre consentement à tout moment. Concrètement :',
            {
              list: [
                'modifier votre profil et vos préférences de notification dans Compte › Paramètres ;',
                'désactiver les notifications push et le son à tout moment ;',
                'supprimer une annonce ou un profil depuis Mes annonces ;',
                'demander la suppression de votre compte dans Compte › Paramètres (archivage après 72 heures, puis suppression définitive à votre demande) ;',
                'pour toute autre demande (copie de vos données, opposition…), écrire à {{email}}. Nous répondons dans un délai d’un mois.',
              ],
            },
            'Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir l’autorité de protection des données à caractère personnel instituée par la loi n° 2024/017.',
          ],
        },
        {
          id: 'securite',
          title: '10. Sécurité',
          blocks: [
            'Nous protégeons vos données par des mesures adaptées : connexions chiffrées (HTTPS), mots de passe chiffrés de façon irréversible, sessions limitées à un appareil et expirant automatiquement, accès de l’équipe limités selon les rôles, limitation des tentatives de connexion et protections contre les scripts malveillants. Aucun système n’étant infaillible, nous vous invitons à choisir un mot de passe robuste et à ne jamais le communiquer.',
          ],
        },
        {
          id: 'mineurs',
          title: '11. Mineurs',
          blocks: [
            'La plateforme est réservée aux personnes âgées d’au moins 18 ans. Nous ne collectons pas sciemment de données concernant des mineurs ; si vous pensez qu’un mineur nous a transmis des données, contactez-nous pour que nous les supprimions.',
          ],
        },
        {
          id: 'modifications',
          title: '12. Modifications',
          blocks: [
            'Nous pouvons modifier cette politique pour tenir compte de l’évolution du service ou de la loi. La date de mise à jour figure en haut de la page ; en cas de changement important, nous vous en informerons sur la plateforme.',
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────────────────
    terms: {
      title: 'Conditions générales d’utilisation',
      intro: [
        'Les présentes conditions générales d’utilisation (CGU) encadrent l’utilisation du site {{website}} et de l’application LudraHome, édités par {{operator}}. En créant un compte ou en utilisant la plateforme, vous acceptez ces conditions sans réserve.',
      ],
      sections: [
        {
          id: 'objet',
          title: '1. Objet du service',
          blocks: [
            '{{brand}} est une plateforme de mise en relation. Elle permet de publier et de consulter :',
            {
              list: [
                'des annonces immobilières (location et vente) publiées par des propriétaires ou des agents ;',
                'des profils de candidats et des offres d’emploi (placement du personnel) ;',
                'des offres de prestataires de services.',
              ],
            },
            '{{brand}} n’est ni propriétaire des biens, ni agent immobilier, ni employeur, ni prestataire des services proposés. Les contrats (bail, vente, contrat de travail, prestation) sont conclus directement entre les utilisateurs, sous leur seule responsabilité.',
          ],
        },
        {
          id: 'compte',
          title: '2. Compte utilisateur',
          blocks: [
            {
              list: [
                'Vous devez avoir au moins 18 ans et fournir des informations exactes et à jour.',
                'L’inscription se fait avec une adresse email vérifiée par code, ou avec votre compte Google. Un numéro de téléphone camerounais valide est demandé.',
                'Un seul compte par personne. Votre compte est personnel : vous êtes responsable de sa confidentialité et de toute activité réalisée avec lui.',
                'Pour votre sécurité, une session ne reste ouverte que sur un appareil à la fois et expire automatiquement après une période d’inactivité.',
                'Prévenez-nous sans délai à {{email}} si vous suspectez une utilisation frauduleuse de votre compte.',
              ],
            },
          ],
        },
        {
          id: 'publication',
          title: '3. Règles de publication',
          blocks: [
            'En publiant un contenu, vous garantissez qu’il est exact, à jour, et que vous avez le droit de le publier (vous êtes propriétaire du bien ou mandaté pour le proposer, titulaire des photos, réellement disponible pour l’emploi ou la prestation). Sont notamment interdits :',
            {
              list: [
                'les annonces fausses, trompeuses, en double, ou portant sur un bien ou un service indisponible ;',
                'toute demande d’argent (avance, frais de visite, caution, frais de dossier) avant une visite ou une rencontre réelle ;',
                'les offres d’emploi illégales, le travail des enfants, le travail forcé, les rémunérations contraires au Code du travail ;',
                'toute discrimination fondée sur l’origine, l’ethnie, la religion, le sexe, la situation familiale, le handicap ou l’état de santé ;',
                'les contenus violents, haineux, diffamatoires, à caractère sexuel ou contraires à l’ordre public ;',
                'l’usurpation d’identité et l’utilisation de photos ou documents appartenant à autrui ;',
                'la publication de coordonnées personnelles dans les textes et photos, la publicité non sollicitée et les liens vers d’autres sites.',
              ],
            },
          ],
        },
        {
          id: 'messagerie',
          title: '4. Messagerie',
          blocks: [
            'La messagerie sert à échanger avec les autres utilisateurs au sujet d’une annonce, d’un profil ou d’une offre. Pour protéger les utilisateurs contre les arnaques, les numéros de téléphone et liens externes sont masqués automatiquement et les images sont contrôlées. Le harcèlement, le spam et les sollicitations frauduleuses sont interdits. La messagerie est actuellement gratuite.',
          ],
        },
        {
          id: 'certification',
          title: '5. Certification et badges',
          blocks: [
            'Les badges de certification indiquent que {{brand}} a examiné des justificatifs fournis par l’utilisateur (identité, carte professionnelle, mandat, justificatif lié au bien, licence). Ils ne constituent ni une garantie de la qualité du bien ou du service, ni une garantie de l’exécution d’un contrat. Un badge peut être retiré à tout moment en cas de doute, de justificatif expiré ou de manquement aux présentes conditions.',
          ],
        },
        {
          id: 'avis',
          title: '6. Avis et signalements',
          blocks: [
            'Les avis doivent être sincères et porter sur une expérience réelle. Tout utilisateur peut signaler une annonce, un profil, un message ou un utilisateur qu’il estime contraire aux présentes conditions. Les signalements abusifs sont interdits.',
          ],
        },
        {
          id: 'moderation',
          title: '7. Modération et sanctions',
          blocks: [
            '{{brand}} peut, sans préavis lorsque la sécurité des utilisateurs l’exige : refuser, masquer ou supprimer un contenu, retirer un badge, restreindre certaines fonctionnalités, suspendre ou fermer un compte. Lorsque c’est possible, la raison de la décision vous est indiquée. Vous pouvez la contester en écrivant à {{email}}.',
          ],
        },
        {
          id: 'securite',
          title: '8. Conseils de sécurité',
          blocks: [
            {
              list: [
                'Ne payez jamais avant d’avoir visité le bien ou rencontré la personne.',
                'Vérifiez l’identité de votre interlocuteur et les documents (titre de propriété, mandat) avant tout engagement.',
                'Rencontrez-vous dans un lieu sûr et privilégiez des paiements traçables.',
                'Signalez tout comportement suspect depuis la plateforme.',
              ],
            },
          ],
        },
        {
          id: 'responsabilite',
          title: '9. Responsabilités',
          blocks: [
            'Chaque utilisateur est seul responsable des contenus qu’il publie, des informations qu’il communique et des engagements qu’il prend avec d’autres utilisateurs. {{brand}} agit en qualité d’hébergeur des contenus publiés par les utilisateurs : elle ne les vérifie pas tous avant leur mise en ligne, mais les retire promptement lorsqu’elle a connaissance de leur caractère illicite.',
            '{{brand}} met tout en œuvre pour assurer le bon fonctionnement de la plateforme, sans pouvoir garantir une disponibilité permanente ni l’absence d’erreurs. Sa responsabilité ne saurait être engagée pour les litiges entre utilisateurs, les pertes résultant d’une transaction conclue entre eux, ou une indisponibilité temporaire du service.',
          ],
        },
        {
          id: 'propriete',
          title: '10. Propriété intellectuelle',
          blocks: [
            'La marque {{brand}}, le logo, la charte graphique et le logiciel de la plateforme sont protégés et ne peuvent être reproduits sans autorisation. Vous restez propriétaire des contenus que vous publiez ; vous accordez à {{brand}}, pour la durée de leur publication, le droit gratuit de les héberger, de les afficher, de les adapter au format de la plateforme et de les traduire automatiquement afin de fournir le service.',
          ],
        },
        {
          id: 'traduction',
          title: '11. Traduction automatique',
          blocks: [
            'Les contenus publiés peuvent être traduits automatiquement (français / anglais). Ces traductions sont fournies à titre indicatif ; seul le texte d’origine fait foi.',
          ],
        },
        {
          id: 'tarifs',
          title: '12. Tarifs',
          blocks: [
            'L’inscription, la publication et la messagerie sont actuellement gratuites. Si des fonctionnalités payantes (forfaits, mise en avant) sont proposées à l’avenir, leurs prix et conditions seront clairement indiqués avant tout paiement, et aucun paiement ne vous sera demandé sans votre accord.',
          ],
        },
        {
          id: 'resiliation',
          title: '13. Fermeture du compte',
          blocks: [
            'Vous pouvez demander la suppression de votre compte à tout moment depuis Compte › Paramètres. Le compte reste utilisable 72 heures (vous reconnecter annule la demande), puis il est archivé : plus rien n’est visible, mais vous pouvez le réactiver. Depuis un compte archivé, vous pouvez demander la suppression définitive : vos données sont effacées 30 jours plus tard, sauf annulation. {{brand}} peut fermer un compte en cas de manquement grave ou répété aux présentes conditions.',
          ],
        },
        {
          id: 'donnees',
          title: '14. Données personnelles',
          blocks: [
            'Le traitement de vos données personnelles est décrit dans notre Politique de confidentialité.',
          ],
        },
        {
          id: 'modifications',
          title: '15. Modification des conditions',
          blocks: [
            'Nous pouvons faire évoluer ces conditions. La version en vigueur est celle publiée sur cette page ; en cas de changement important, vous en serez informé sur la plateforme. Continuer à utiliser le service après cette information vaut acceptation des nouvelles conditions.',
          ],
        },
        {
          id: 'droit',
          title: '16. Droit applicable et litiges',
          blocks: [
            'Les présentes conditions sont soumises au droit camerounais, notamment à la loi n° 2010/021 du 21 décembre 2010 régissant le commerce électronique. En cas de litige, une solution amiable sera recherchée en priorité en écrivant à {{email}}. À défaut, les tribunaux compétents de {{courtsCity}} seront saisis.',
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────────────────
    notice: {
      title: 'Mentions légales',
      intro: [
        'Conformément à la loi n° 2010/021 du 21 décembre 2010 régissant le commerce électronique au Cameroun, voici les informations relatives à l’éditeur et aux hébergeurs du site {{website}} et de l’application LudraHome.',
      ],
      sections: [
        {
          id: 'editeur',
          title: 'Éditeur',
          blocks: [
            {
              list: [
                'Raison sociale : {{operator}}',
                'Forme juridique et capital : {{legalForm}}',
                'Siège social : {{address}}',
                'RCCM : {{rccm}}',
                'NIU : {{niu}}',
                'Email : {{email}}',
                'Téléphone : {{phone}}',
                'Directeur de la publication : {{publicationDirector}}',
              ],
            },
          ],
        },
        {
          id: 'hebergement',
          title: 'Hébergement',
          blocks: [
            {
              list: [
                'Site web : Vercel Inc. — vercel.com',
                'Serveur de l’application : Render Services, Inc. — render.com',
                'Base de données : Google LLC (Firebase / Google Cloud), 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis — firebase.google.com',
                'Photos : Cloudinary — cloudinary.com',
              ],
            },
          ],
        },
        {
          id: 'propriete',
          title: 'Propriété intellectuelle',
          blocks: [
            'La marque {{brand}}, son logo, ses textes, sa charte graphique et son logiciel sont la propriété de {{operator}}. Toute reproduction ou utilisation sans autorisation écrite est interdite. Les annonces, photos et profils restent la propriété de leurs auteurs.',
          ],
        },
        {
          id: 'signalement',
          title: 'Signaler un contenu',
          blocks: [
            'Pour signaler un contenu illicite, utilisez le bouton « Signaler » présent sur chaque annonce, profil ou conversation, ou écrivez à {{email}} en précisant l’adresse de la page concernée et le motif.',
          ],
        },
        {
          id: 'donnees',
          title: 'Données personnelles',
          blocks: [
            'Les informations sur le traitement de vos données figurent dans la Politique de confidentialité. Les règles d’utilisation du service figurent dans les Conditions générales d’utilisation.',
          ],
        },
      ],
    },
  },
};
