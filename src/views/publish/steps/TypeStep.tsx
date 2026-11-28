'use client';

import { FileText, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { tr } from '@/language/i18n';
import { formatShortStamp } from '@/utilis/format';
import type { PublishDraft, Universe } from '@/types';
import { Pill } from '@/components/ui/Pill';
import { ChoiceCard, UniverseDot } from '@/components/ui/ChoiceCard';
import { API_MODE } from '@/lib/mock';
import { isLiveUniverse } from '@/lib/liveEndpoints';
import { dataOf } from '../schemas';

/** Mode réel : seuls les univers dont la publication est livrée par le backend sont proposés. */
const canPublish = (u: Universe) => API_MODE !== 'live' || isLiveUniverse(u);

/** Types de publication ; titres et descriptions : publish.type.<valeur>.title / .description. */
export const TYPE_CHOICES: { value: Universe; code: string; className: string }[] = [
  { value: 'immobilier', code: 'IM', className: 'bg-brand' },
  { value: 'personnel', code: 'PE', className: 'bg-perso' },
  { value: 'services', code: 'SE', className: 'bg-service' },
];

const typeLabel = (u: Universe | null) => (u ? tr(`publish.type.${u}.title`) : tr('publish.type.draft'));

interface TypeStepProps {
  selected: Universe | null;
  onSelect: (type: Universe) => void;
  drafts: PublishDraft[];
  currentDraftId: string;
  onResume: (id: string) => void;
  onDelete: (d: PublishDraft) => void;
  error?: string;
}

export function TypeStep({ selected, onSelect, drafts, currentDraftId, onResume, onDelete, error }: TypeStepProps) {
  const { t } = useTranslation();
  const others = drafts.filter((d) => d.id !== currentDraftId);
  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-navy">{t('publish.stepTitle.type')}</legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TYPE_CHOICES.map((c) => (
            <ChoiceCard
              key={c.value}
              name="publish-type"
              value={c.value}
              selected={selected === c.value}
              onSelect={() => onSelect(c.value)}
              disabled={!canPublish(c.value)}
              title={t(`publish.type.${c.value}.title`)}
              description={canPublish(c.value) ? t(`publish.type.${c.value}.description`) : t('publish.type.soon')}
              icon={<UniverseDot code={c.code} className={c.className} />}
              badge={<Pill tone="brand" className="self-end">{t('publish.type.chosen')}</Pill>}
            />
          ))}
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
      </fieldset>

      {others.length > 0 && (
        <section aria-labelledby="drafts-title">
          <h2 id="drafts-title" className="mb-2 text-sm font-semibold text-navy">{t('publish.type.resume')}</h2>
          <ul className="flex flex-col gap-2">
            {others.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                <button type="button" onClick={() => onResume(d.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-medium text-navy">{(dataOf(d) as { title?: string }).title || typeLabel(d.type)}</span>
                  <span className="block text-xs text-slate-500">{typeLabel(d.type)} · {t('publish.type.modified', { date: formatShortStamp(d.updatedAt) })}</span>
                </button>
                <button type="button" onClick={() => onDelete(d)} aria-label={t('publish.type.deleteDraft')} className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
