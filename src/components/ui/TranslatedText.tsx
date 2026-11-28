'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';
import { cn } from '@/utilis/utils';
import { translationService, type ContentLanguage, type TranslationResult } from '@/services/translation.service';

type Mode = 'auto' | 'manual';

/**
 * Texte écrit par un utilisateur, traduisible dans la langue de l'interface.
 *  - `auto`  : interface en anglais ⇒ traduit automatiquement (annonces, profils publics) ;
 *              interface en français ⇒ lien « Traduire » (on ne paie pas Google pour du français vers le français).
 *  - `manual`: toujours à la demande (messages privés).
 * Le texte original reste accessible (« Voir l'original »).
 */
export function useTranslatedText(text: string | null | undefined, { mode = 'auto', isPrivate = false }: { mode?: Mode; isPrivate?: boolean } = {}) {
  const { i18n } = useTranslation();
  const target: ContentLanguage = i18n.language?.startsWith('en') ? 'en' : 'fr';
  const [enabled, setEnabled] = useState(false);
  const [requested, setRequested] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => { let on = true; translationService.isEnabled().then((v) => { if (on) setEnabled(v); }); return () => { on = false; }; }, []);
  // Changement de texte ou de langue : on repart de zéro
  useEffect(() => { setResult(null); setRequested(false); setShowOriginal(false); setFailed(false); }, [text, target]);

  const wanted = enabled && !!text?.trim() && (requested || (mode === 'auto' && target === 'en'));
  useEffect(() => {
    if (!wanted || !text) return;
    let on = true;
    setLoading(true);
    translationService.translate(text, target, isPrivate)
      .then((r) => { if (on) setResult(r); })
      .catch(() => { if (on) setFailed(true); })
      .finally(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, [wanted, text, target, isPrivate]);

  const translated = Boolean(result?.translated) && !showOriginal;
  return {
    text: translated ? result!.text : (text ?? ''),
    /** Le lien peut-il être affiché ? (fonction activée et texte non vide, pas déjà dans la bonne langue) */
    available: enabled && !!text?.trim() && !(result && !result.translated),
    translated,
    isAuto: mode === 'auto' && target === 'en',
    loading,
    failed,
    request: () => { setRequested(true); setShowOriginal(false); },
    toggleOriginal: () => setShowOriginal((v) => !v),
    hasResult: Boolean(result?.translated),
  };
}

/** Lien « Traduire / Voir l'original » à placer sous un texte traduit avec useTranslatedText. */
export function TranslateToggle({ state, className }: { state: ReturnType<typeof useTranslatedText>; className?: string }) {
  const { t } = useTranslation();
  if (!state.available) return null;
  let label: string;
  let onClick: () => void;
  if (state.loading) { label = t('translate.loading'); onClick = () => {}; }
  else if (state.failed) { label = t('translate.failed'); onClick = state.request; }
  else if (state.hasResult) { label = state.translated ? t('translate.showOriginal') : t('translate.showTranslation'); onClick = state.toggleOriginal; }
  else if (state.isAuto) return null;
  else { label = t('translate.translate'); onClick = state.request; }
  return (
    <button type="button" onClick={onClick} disabled={state.loading}
      className={cn('mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 hover:text-brand disabled:opacity-60', className)}>
      <Languages className="w-3.5 h-3.5" aria-hidden="true" />
      {state.translated && <span className="text-slate-400">{t('translate.translatedBy')} ·</span>}
      {label}
    </button>
  );
}

/** Texte traduisible + son lien, en un composant (cas le plus courant). */
export function TranslatedText({ text, mode = 'auto', isPrivate = false, as: Tag = 'p', className, toggleClassName, hideToggle }: {
  text: string | null | undefined; mode?: Mode; isPrivate?: boolean; as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3';
  className?: string; toggleClassName?: string; hideToggle?: boolean;
}) {
  const state = useTranslatedText(text, { mode, isPrivate });
  return (
    <>
      <Tag className={className}>{state.text}</Tag>
      {!hideToggle && <div><TranslateToggle state={state} className={toggleClassName} /></div>}
    </>
  );
}
