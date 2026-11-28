'use client';

import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ContactDetails } from '@/types';
import type { MobileMoneyPayment } from '@/hooks/useMobileMoneyPayment';
import { MobileMoneyCheckout } from '@/components/payment/MobileMoneyCheckout';
import { ContactReveal } from './ContactReveal';

interface UnlockContactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  price: number;
  listingTitle: string;
  defaultPhone?: string;
  payment: MobileMoneyPayment;
  contact: ContactDetails | null;
}

/** M04 — Débloquer le contact direct (bottom sheet sur mobile). */
export function UnlockContactModal({ open, onOpenChange, price, listingTitle, defaultPhone, payment, contact }: UnlockContactModalProps) {
  const { t } = useTranslation();
  return (
    <MobileMoneyCheckout
      open={open}
      onOpenChange={onOpenChange}
      payment={payment}
      title={t('listing.unlock.title')}
      description={t('listing.unlock.description')}
      icon={(
        <span className="w-16 h-16 rounded-full bg-trust-50 flex items-center justify-center">
          <MessageCircle className="w-8 h-8 text-trust" />
        </span>
      )}
      itemLabel={t('listing.unlock.item')}
      amount={price}
      defaultPhone={defaultPhone}
      footnote={t('listing.unlock.footnote')}
      paidTitle={t('listing.toast.unlocked')}
      paidContent={(
        <>
          {contact ? <ContactReveal contact={contact} listingTitle={listingTitle} /> : <p className="text-center text-sm text-slate-400">{t('listing.unlock.loading')}</p>}
          <p className="text-xs text-slate-400 text-center">{t('listing.unlock.find')}</p>
        </>
      )}
    />
  );
}
