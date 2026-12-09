import type { LegalTexts } from './types';

/** English version (translation — the French text prevails in case of discrepancy). */
export const legalEn: LegalTexts = {
  ui: {
    updated: 'Last updated:',
    toc: 'Contents',
    missing: '[to be completed]',
    otherDocs: 'See also',
    contact: 'Any questions? Write to us at {{email}}.',
  },
  docs: {
    // ─────────────────────────────────────────────────────────────────────────
    privacy: {
      title: 'Privacy policy',
      intro: [
        '{{brand}} is a Cameroonian platform that connects people across three areas: real estate (rentals and sales), staff placement (candidates and recruiters) and other services (service providers). This policy explains what personal data we process, why, who we share it with and what your rights are.',
        'It applies to the website {{website}} and to the installable LudraHome app. It is drawn up in accordance with Law No. 2024/017 of 23 December 2024 on the protection of personal data in Cameroon and Law No. 2010/012 of 21 December 2010 on cybersecurity and cybercrime. This English version is a translation; the French version prevails.',
      ],
      sections: [
        {
          id: 'controller',
          title: '1. Data controller',
          blocks: [
            'The data controller is {{operator}}, {{legalForm}}, with its registered office at {{address}} (RCCM: {{rccm}}, NIU: {{niu}}).',
            'For any question about your data or to exercise your rights: {{email}}.',
          ],
        },
        {
          id: 'data',
          title: '2. Data we collect',
          blocks: [
            'We only collect the data needed to run the service:',
            {
              list: [
                'Account: name, email address, phone number, WhatsApp number (optional), city, profile photo (optional), password (stored only in encrypted, irreversible form), role (user, owner, agent, candidate, recruiter, service provider).',
                'Sign in with Google (if you choose it): your Google account identifier, name, verified email address and profile photo, provided by Google. We never receive your Google password.',
                'Published content: property listings, service offers, candidate profiles and job offers, with the text, prices, city, district and photos you add.',
                'Messaging: messages and images exchanged between users, date and read status.',
                'Certification and supporting documents (when you request a badge): ID document, professional card, mandate, property-related proof, operating licence and, if you agree, the location of a property.',
                'Activity on the platform: favorites, saved searches and alerts, reviews, reports, notifications received, notification and language preferences.',
                'Technical data: login sessions (device and browser type), IP address used temporarily for security (abuse prevention), your device’s push notification subscription, technical and administration logs.',
              ],
            },
            'We never ask for, and you must not publish, so-called sensitive data (health, religion, ethnic origin, political opinions, family status…). Candidate profiles never show a phone number, email, address or age.',
          ],
        },
        {
          id: 'purposes',
          title: '3. Why we use your data',
          blocks: [
            {
              list: [
                'Create and manage your account, sign you in and secure your session (performance of the service).',
                'Publish, display and search listings, profiles and offers (performance of the service).',
                'Enable contact and messaging between users (performance of the service).',
                'Send you verification codes, password reset emails and the notifications you have chosen (performance of the service, and consent for push notifications).',
                'Check supporting documents and grant certification badges (performance of the service, at your request).',
                'Moderate content, handle reports, prevent fraud and scams, and keep the platform secure (legitimate interest).',
                'Automatically translate published content for users browsing in another language (legitimate interest).',
                'Comply with our legal obligations and requests from competent authorities (legal obligation).',
              ],
            },
            'We do not sell your data and we do not use it for targeted advertising. We use no advertising analytics tools.',
          ],
        },
        {
          id: 'visibility',
          title: '4. What other users can see',
          blocks: [
            {
              list: [
                'Publicly: your name, photo, city, badges, published listings and offers, and reviews about you.',
                'Never publicly: your email address, phone number, certification documents and the exact location of a property.',
                'In messaging: your messages are only visible to the person you are talking to. For your safety, phone numbers and external links typed in messages are automatically hidden or removed, and images are checked.',
              ],
            },
          ],
        },
        {
          id: 'recipients',
          title: '5. Who receives your data',
          blocks: [
            'Your data is accessible to authorised {{brand}} staff (support, moderation, verification), only to the extent needed for their tasks. It is also processed by our technical providers, acting solely on our instructions:',
            {
              list: [
                'Vercel Inc. (website hosting);',
                'Render Services, Inc. (application server hosting);',
                'Google LLC – Firebase / Google Cloud (database), Google Cloud Translation (automatic translation of published content) and Google Identity Services (sign in with Google, if you choose it);',
                'Cloudinary (photo storage and delivery);',
                'Brevo (sending emails: verification codes, password reset);',
                'the notification services of your browser or phone (Google, Apple, Mozilla, Samsung…) to deliver push notifications.',
              ],
            },
            'We may disclose data to administrative or judicial authorities where required by law.',
          ],
        },
        {
          id: 'transfers',
          title: '6. Transfers outside Cameroon',
          blocks: [
            'Some of our providers store or process data outside Cameroon (notably in the United States and the European Union). We choose recognised providers that apply appropriate security and confidentiality measures, and we limit the data shared to what is strictly necessary.',
          ],
        },
        {
          id: 'retention',
          title: '7. Retention',
          blocks: [
            {
              list: [
                'Account and published content: as long as your account is active.',
                'Deletion request (Settings): your account stays usable for 72 hours; signing in again during that time cancels the request.',
                'After that, the account is archived: your listings, services and profile are no longer visible and nobody can message you, but nothing is erased. You can reactivate it at any time by signing in.',
                'Permanent deletion (from an archived account): all your data, including photos, is automatically erased 30 days after your request; you can cancel during that time. Your conversations remain for the people you talked to, under the name “Deleted user” and without your images. Only data the law requires us to keep is retained.',
                'Verification codes: 10 minutes. Password reset links: 1 hour.',
                'Certification documents: for the duration of the review, then as long as the badge is active.',
                'IP addresses used for security: a few minutes, in memory only.',
                'Security and administration logs: as long as needed to secure the service and handle any disputes.',
              ],
            },
          ],
        },
        {
          id: 'cookies',
          title: '8. Cookies and storage on your device',
          blocks: [
            'We only use cookies and storage that are necessary for the service to work and do not require consent:',
            {
              list: [
                'login session cookies (keep your account signed in and protect forms);',
                'browser local storage: login tokens, chosen language, choices about installing the app and notifications;',
                'service worker: lets you install the app and receive push notifications. No page is cached to track your activity.',
              ],
            },
            'If you sign in with Google, Google may set its own cookies during that sign-in, under its own privacy policy.',
          ],
        },
        {
          id: 'rights',
          title: '9. Your rights',
          blocks: [
            'Under the law, you have the right to access, rectify, erase and object, and to withdraw your consent at any time. In practice:',
            {
              list: [
                'edit your profile and notification preferences in Account › Settings;',
                'turn off push notifications and sound at any time;',
                'delete a listing or profile from My listings;',
                'request deletion of your account in Account › Settings (archived after 72 hours, then permanently deleted at your request);',
                'for any other request (copy of your data, objection…), write to {{email}}. We reply within one month.',
              ],
            },
            'If you believe your rights are not respected, you may contact the personal data protection authority established by Law No. 2024/017.',
          ],
        },
        {
          id: 'security',
          title: '10. Security',
          blocks: [
            'We protect your data with appropriate measures: encrypted connections (HTTPS), irreversibly encrypted passwords, sessions limited to one device that expire automatically, role-based staff access, limits on login attempts and protections against malicious scripts. As no system is infallible, please choose a strong password and never share it.',
          ],
        },
        {
          id: 'minors',
          title: '11. Minors',
          blocks: [
            'The platform is reserved for people aged 18 or over. We do not knowingly collect data about minors; if you believe a minor has sent us data, contact us so we can delete it.',
          ],
        },
        {
          id: 'changes',
          title: '12. Changes',
          blocks: [
            'We may update this policy to reflect changes to the service or the law. The update date appears at the top of the page; for significant changes, we will inform you on the platform.',
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────────────────
    terms: {
      title: 'Terms of use',
      intro: [
        'These terms of use govern the use of the website {{website}} and the LudraHome app, published by {{operator}}. By creating an account or using the platform, you accept these terms in full. This English version is a translation; the French version prevails.',
      ],
      sections: [
        {
          id: 'purpose',
          title: '1. The service',
          blocks: [
            '{{brand}} is a platform that connects people. It lets you publish and browse:',
            {
              list: [
                'property listings (rentals and sales) published by owners or agents;',
                'candidate profiles and job offers (staff placement);',
                'offers from service providers.',
              ],
            },
            '{{brand}} is not the owner of the properties, nor an estate agent, an employer or a provider of the services offered. Contracts (lease, sale, employment contract, service) are concluded directly between users, under their sole responsibility.',
          ],
        },
        {
          id: 'account',
          title: '2. User account',
          blocks: [
            {
              list: [
                'You must be at least 18 years old and provide accurate, up-to-date information.',
                'You sign up with an email address verified by code, or with your Google account. A valid Cameroonian phone number is required.',
                'One account per person. Your account is personal: you are responsible for keeping it confidential and for all activity carried out with it.',
                'For your security, a session stays open on only one device at a time and expires automatically after a period of inactivity.',
                'Tell us without delay at {{email}} if you suspect fraudulent use of your account.',
              ],
            },
          ],
        },
        {
          id: 'publishing',
          title: '3. Publishing rules',
          blocks: [
            'By publishing content, you guarantee that it is accurate, up to date, and that you have the right to publish it (you own the property or are mandated to offer it, you own the photos, you are genuinely available for the job or service). The following are prohibited in particular:',
            {
              list: [
                'false, misleading or duplicate listings, or listings for an unavailable property or service;',
                'any request for money (advance, viewing fee, deposit, application fee) before a real viewing or meeting;',
                'illegal job offers, child labour, forced labour, pay contrary to the Labour Code;',
                'any discrimination based on origin, ethnicity, religion, sex, family status, disability or health;',
                'violent, hateful, defamatory, sexual content or content contrary to public order;',
                'identity theft and the use of photos or documents belonging to others;',
                'publishing personal contact details in text and photos, unsolicited advertising and links to other websites.',
              ],
            },
          ],
        },
        {
          id: 'messaging',
          title: '4. Messaging',
          blocks: [
            'Messaging is for talking with other users about a listing, profile or offer. To protect users from scams, phone numbers and external links are automatically hidden and images are checked. Harassment, spam and fraudulent solicitations are prohibited. Messaging is currently free.',
          ],
        },
        {
          id: 'certification',
          title: '5. Certification and badges',
          blocks: [
            'Certification badges show that {{brand}} has reviewed documents provided by the user (identity, professional card, mandate, property-related proof, licence). They are neither a guarantee of the quality of the property or service, nor a guarantee that a contract will be performed. A badge may be withdrawn at any time in case of doubt, an expired document or a breach of these terms.',
          ],
        },
        {
          id: 'reviews',
          title: '6. Reviews and reports',
          blocks: [
            'Reviews must be honest and based on a real experience. Any user may report a listing, profile, message or user they consider contrary to these terms. Abusive reports are prohibited.',
          ],
        },
        {
          id: 'moderation',
          title: '7. Moderation and sanctions',
          blocks: [
            '{{brand}} may, without notice where user safety requires it: refuse, hide or delete content, withdraw a badge, restrict certain features, suspend or close an account. Where possible, you will be told the reason for the decision. You can challenge it by writing to {{email}}.',
          ],
        },
        {
          id: 'safety',
          title: '8. Safety tips',
          blocks: [
            {
              list: [
                'Never pay before viewing the property or meeting the person.',
                'Check the identity of the person and the documents (title deed, mandate) before any commitment.',
                'Meet in a safe place and prefer traceable payments.',
                'Report any suspicious behaviour from the platform.',
              ],
            },
          ],
        },
        {
          id: 'liability',
          title: '9. Liability',
          blocks: [
            'Each user is solely responsible for the content they publish, the information they share and the commitments they make with other users. {{brand}} acts as a host of the content published by users: it does not review all of it before publication, but removes it promptly once it becomes aware that it is unlawful.',
            '{{brand}} does its best to keep the platform running properly, but cannot guarantee permanent availability or the absence of errors. It cannot be held liable for disputes between users, losses resulting from a transaction between them, or temporary unavailability of the service.',
          ],
        },
        {
          id: 'ip',
          title: '10. Intellectual property',
          blocks: [
            'The {{brand}} brand, logo, design and platform software are protected and may not be reproduced without permission. You remain the owner of the content you publish; for the time it is published, you grant {{brand}} a free right to host, display, adapt it to the platform’s format and translate it automatically in order to provide the service.',
          ],
        },
        {
          id: 'translation',
          title: '11. Automatic translation',
          blocks: [
            'Published content may be translated automatically (French / English). These translations are for information only; the original text prevails.',
          ],
        },
        {
          id: 'pricing',
          title: '12. Pricing',
          blocks: [
            'Signing up, publishing and messaging are currently free. If paid features (packages, promotion) are offered in the future, their prices and conditions will be clearly shown before any payment, and no payment will be requested without your agreement.',
          ],
        },
        {
          id: 'closure',
          title: '13. Closing your account',
          blocks: [
            'You can request deletion of your account at any time from Account › Settings. The account stays usable for 72 hours (signing in again cancels the request), then it is archived: nothing is visible any more, but you can reactivate it. From an archived account, you can request permanent deletion: your data is erased 30 days later unless you cancel. {{brand}} may close an account in case of serious or repeated breach of these terms.',
          ],
        },
        {
          id: 'data',
          title: '14. Personal data',
          blocks: [
            'How we process your personal data is described in our Privacy policy.',
          ],
        },
        {
          id: 'changes',
          title: '15. Changes to these terms',
          blocks: [
            'We may change these terms. The version in force is the one published on this page; for significant changes, you will be informed on the platform. Continuing to use the service after being informed means you accept the new terms.',
          ],
        },
        {
          id: 'law',
          title: '16. Governing law and disputes',
          blocks: [
            'These terms are governed by Cameroonian law, in particular Law No. 2010/021 of 21 December 2010 governing electronic commerce. In case of dispute, an amicable solution will first be sought by writing to {{email}}. Failing that, the competent courts of {{courtsCity}} will have jurisdiction.',
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────────────────────────────────
    notice: {
      title: 'Legal notice',
      intro: [
        'In accordance with Law No. 2010/021 of 21 December 2010 governing electronic commerce in Cameroon, here is the information about the publisher and hosts of the website {{website}} and the LudraHome app.',
      ],
      sections: [
        {
          id: 'publisher',
          title: 'Publisher',
          blocks: [
            {
              list: [
                'Company name: {{operator}}',
                'Legal form and share capital: {{legalForm}}',
                'Registered office: {{address}}',
                'RCCM: {{rccm}}',
                'NIU: {{niu}}',
                'Email: {{email}}',
                'Phone: {{phone}}',
                'Publication director: {{publicationDirector}}',
              ],
            },
          ],
        },
        {
          id: 'hosting',
          title: 'Hosting',
          blocks: [
            {
              list: [
                'Website: Vercel Inc. — vercel.com',
                'Application server: Render Services, Inc. — render.com',
                'Database: Google LLC (Firebase / Google Cloud), 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA — firebase.google.com',
                'Photos: Cloudinary — cloudinary.com',
              ],
            },
          ],
        },
        {
          id: 'ip',
          title: 'Intellectual property',
          blocks: [
            'The {{brand}} brand, logo, texts, design and software are the property of {{operator}}. Any reproduction or use without written permission is prohibited. Listings, photos and profiles remain the property of their authors.',
          ],
        },
        {
          id: 'report',
          title: 'Reporting content',
          blocks: [
            'To report unlawful content, use the “Report” button on each listing, profile or conversation, or write to {{email}} stating the address of the page concerned and the reason.',
          ],
        },
        {
          id: 'data',
          title: 'Personal data',
          blocks: [
            'Information on how your data is processed is in the Privacy policy. The rules for using the service are in the Terms of use.',
          ],
        },
      ],
    },
  },
};
