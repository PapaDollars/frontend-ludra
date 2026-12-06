'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Flag, MapPin, MessageCircle, Scale } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { refLabel } from '@/language/i18n';
import { TranslateToggle, useTranslatedText } from '@/components/ui/TranslatedText';

import URL from '@/utilis/url/url_front';
import { formatAmount } from '@/utilis/format';
import { ApiError } from '@/lib/api';
import { useRole } from '@/hooks/useRole';
import { servicesService } from '@/services/services.service';
import type { ServiceProviderDetail } from '@/types';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Pill } from '@/components/ui/Pill';
import { Rating } from '@/components/ui/Rating';
import { useToast } from '@/components/ui/Toast';
import { ReportDialog } from '@/components/report/ReportDialog';
import { MediaCarousel } from '@/views/listing/components/MediaCarousel';
import { NotGuaranteedNote, RegulatedNote, ServicesSafetyCard } from './components/ServiceParts';

/** Profil prestataire (M14) : carte, profil, avis, message, signalement. */
export default function ServiceProviderPage({ id }: { id: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { isAuthenticated } = useRole();
  const [p, setP] = useState<ServiceProviderDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const { show: showToast, node: toastNode } = useToast();
  const title = useTranslatedText(p?.title);
  const description = useTranslatedText(p?.description);

  // Arrivée après publication (?published=1) ou modification (?updated=1)
  useEffect(() => {
    if (!p) return;
    const q = new URLSearchParams(window.location.search);
    if (!q.has('published') && !q.has('updated')) return;
    showToast(q.has('updated') ? t('services.toast.updated') : t('services.toast.published'));
    router.replace(URL.v2.serviceProvider(id), { scroll: false });
  }, [p, id, router, showToast, t]);

  useEffect(() => {
    servicesService.provider(id).then(setP).catch((e) => { if (e instanceof ApiError && e.status === 404) setNotFound(true); else showToast(t('account.s.profileUnavailable')); });
  }, [id, showToast]);

  if (notFound) {
    return (
      <ShellColumns>
        <div className="mx-4 md:mx-0 mt-4 md:mt-0 bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <h1 className="text-xl font-bold text-navy mb-2">{t('services.providerNotFound')}</h1>
          <Link href={URL.v2.services} className="inline-flex h-10 px-5 items-center rounded-lg bg-brand text-white text-sm font-semibold">{t('services.all')}</Link>
        </div>
      </ShellColumns>
    );
  }
  if (!p) return <ShellColumns><div className="h-[50vh] animate-pulse mx-4 md:mx-0 rounded-2xl bg-white" />{toastNode}</ShellColumns>;

  const name = p.businessName ?? p.publisher.name;

  return (
    <ShellColumns right={<ServicesSafetyCard />}>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push(URL.v2.serviceCategory(p.category)))} className="mx-4 md:mx-0 self-start inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy">
          <ArrowLeft className="w-4 h-4" /> {t('common.back')}
        </button>

        <article className="bg-white md:rounded-2xl border-y md:border border-slate-200 overflow-hidden">
          {p.media.length > 0 && <MediaCarousel media={p.media} title={title.text} />}
          <div className="p-4 md:p-6 flex flex-col gap-4">
            <header className="flex flex-col sm:flex-row sm:items-start gap-4">
              <UserAvatar name={name} src={p.publisher.avatar} size="lg" className="!bg-service-50 !text-service" />
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-bold text-navy">{name}</h1>
                <div className="flex flex-wrap gap-1.5 my-1">
                  <Link href={URL.v2.serviceCategory(p.category)}><Pill tone="service-soft">{refLabel('serviceCategory', p.category, p.categoryLabel)}</Pill></Link>
                  {p.badges.identityVerified && <Pill tone="trust">{t('messages.view.identityVerified')}</Pill>}
                  {p.regulated && (p.badges.regulatedVerified
                    ? <Pill tone="brand"><Scale className="w-3 h-3" /> {p.regulatedProfession ? t('services.licensedAs', { profession: p.regulatedProfession }) : t('common.regulatedPro')}</Pill>
                    : <Pill tone="neutral-soft">{t('services.licenseUnverified')}</Pill>)}
                </div>
                <p className="text-sm text-slate-600">{title.text}</p>
                <Link href={URL.v2.reviews(p.publisher.id)} className="inline-flex mt-1 hover:underline"><Rating value={p.publisher.rating} count={p.publisher.reviewsCount} /></Link>
              </div>
              {!p.viewerIsOwner && (
                <Link href={`${URL.v2.messages}?to=${p.publisher.id}&item=${p.id}`} className="h-10 px-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand text-white text-sm font-semibold">
                  <MessageCircle className="w-4 h-4" /> {t('services.quote')}
                </Link>
              )}
            </header>

            {p.regulated && <RegulatedNote />}

            <section aria-labelledby="svc-desc">
              <h2 id="svc-desc" className="font-semibold text-navy mb-1">{t('services.services')}</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{description.text}</p>
              <TranslateToggle state={description} />
            </section>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl bg-surface p-3">
                <dt className="text-xs text-slate-500">{t('publish.review.structure')}</dt>
                <dd className="font-medium text-navy">{p.structure === 'entreprise' ? t('publish.profile.company') : t('publish.profile.independent')}</dd>
              </div>
              <div className="rounded-xl bg-surface p-3">
                <dt className="text-xs text-slate-500">{t('services.indicativeRate')}</dt>
                <dd className="font-medium text-navy">{p.priceFrom !== undefined ? t('common.priceFrom', { price: formatAmount(p.priceFrom) }) : t('services.onQuote')}</dd>
              </div>
              <div className="rounded-xl bg-surface p-3">
                <dt className="text-xs text-slate-500">{t('services.zones')}</dt>
                <dd className="font-medium text-navy flex flex-wrap gap-1">
                  {p.zones.map((z) => <span key={z} className="inline-flex items-center gap-0.5"><MapPin className="w-3 h-3 text-slate-400" />{z}</span>)}
                </dd>
              </div>
            </dl>

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
              <span>{t('services.freeMessaging')}</span>
              {!p.viewerIsOwner && (
                <button type="button" onClick={() => (isAuthenticated ? setReportOpen(true) : router.push(URL.auth.loginThen(URL.v2.serviceProvider(id))))} className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600">
                  <Flag className="w-3.5 h-3.5" /> {t('listing.report')}
                </button>
              )}
            </footer>
          </div>
        </article>

        <NotGuaranteedNote className="mx-4 md:mx-0" />
      </div>
      <ReportDialog open={reportOpen} onOpenChange={setReportOpen} targetType="user" targetId={p.publisher.id} onDone={() => showToast(t('listing.toast.reportThanks'))} />
      {toastNode}
    </ShellColumns>
  );
}
