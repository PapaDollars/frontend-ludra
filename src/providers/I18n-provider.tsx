'use client';

import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';

import i18n, { preferredLanguage } from '@/language/i18n';
import { watchPageTitle } from '@/language/pageTitles';
import { I18nProviderProps } from '@/types/i18Type';

/**
 * Le serveur rend toujours en français. La langue choisie (anglais) n'est appliquée qu'une fois React
 * inactif, c'est-à-dire après l'hydratation de toutes les zones de la page : la changer plus tôt ferait
 * différer le texte des zones pas encore hydratées de celui du serveur (erreur d'hydratation).
 */
export default function I18nProvider({ children }: I18nProviderProps) {
  useEffect(() => {
    const sync = (lng: string) => { document.documentElement.lang = lng; };
    i18n.on('languageChanged', sync);
    const lng = preferredLanguage();
    let cancel = () => {};
    if (lng !== i18n.language) {
      const apply = () => { i18n.changeLanguage(lng); };
      if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(apply, { timeout: 1500 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(apply, 200);
        cancel = () => clearTimeout(id);
      }
    } else sync(lng);
    return () => { cancel(); i18n.off('languageChanged', sync); };
  }, []);

  // Titres d'onglet traduits en anglais
  useEffect(() => watchPageTitle(), []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
