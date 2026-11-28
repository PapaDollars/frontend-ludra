'use client';

import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput } from '@/components/ui/Form';

/** « bonamoussadi   carrefour » → « Bonamoussadi Carrefour » (même règle que le backend). */
export const formatDistrict = (value: string) => value
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, 60)
  .replace(/(^|[\s\-'’])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());

interface DistrictInputProps {
  id: string;
  value: string;
  onChange: (value: string | undefined) => void;
  /** Quartiers connus de la ville (liste de base + ajoutés par les utilisateurs). */
  districts: string[];
  /** Ville choisie : sans ville, le champ est désactivé. */
  city?: string;
  onBlur?: () => void;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

/**
 * Quartier : choix dans la liste OU saisie libre d'un quartier absent (retenu par le serveur à la publication
 * et proposé ensuite à tout le monde). Liste native `datalist` : suggestions au clavier et sur mobile.
 */
export function DistrictInput({ id, value, onChange, districts, city, onBlur, ...aria }: DistrictInputProps) {
  const { t } = useTranslation();
  const listId = useId();
  return (
    <>
      <TextInput
        id={id}
        list={listId}
        value={value}
        maxLength={60}
        disabled={!city}
        autoComplete="off"
        placeholder={city ? t('ui.district.placeholder') : t('search.f.cityFirst')}
        onChange={(e) => onChange(e.target.value || undefined)}
        onBlur={() => { const v = formatDistrict(value); if (v !== value) onChange(v || undefined); onBlur?.(); }}
        {...aria}
      />
      <datalist id={listId}>
        {districts.map((d) => <option key={d} value={d} />)}
      </datalist>
    </>
  );
}
