'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utilis/utils';
import logoWordmark from '@/assets/img/logo-wordmark.png';
import logoWordmarkLight from '@/assets/img/logo-wordmark-light.png';

type LogoVariant = 'default' | 'light';

/**
 * Logo « LudraHome » de la V1 (Ludra #00117D + Home #FC6400). `light` : « Ludra » en blanc, pour les fonds sombres.
 * La version par défaut a un fin contour blanc (invisible sur fond clair) : quand le navigateur d'un téléphone
 * assombrit le site de force, « Ludra » reste lisible. Le contour ajoute 4 px autour de l'image d'origine (72 px de haut),
 * d'où une hauteur affichée ×80/72 pour garder des lettres de la même taille.
 */
export function LogoImage({ variant = 'default', className }: { variant?: LogoVariant; className?: string }) {
  return (
    <Image
      src={variant === 'light' ? logoWordmarkLight : logoWordmark}
      alt="LudraHome"
      priority
      className={cn(variant === 'light' ? 'h-5 md:h-6' : 'h-[22px] md:h-[27px]', 'w-auto', className)}
    />
  );
}

export function Logo({ variant, className, imageClassName }: { variant?: LogoVariant; className?: string; imageClassName?: string }) {
  const { t } = useTranslation();
  return (
    <Link href="/" className={cn('flex items-center shrink-0', className)} aria-label={t('shell.top.home')}>
      <LogoImage variant={variant} className={imageClassName} />
    </Link>
  );
}
