'use client';

import { ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useRole } from '@/hooks/useRole';
import URL from '@/utilis/url/url_front';
import { TopBar } from './TopBar';
import { MobileBottomNav } from './MobileBottomNav';
import { AppPrompts } from './AppPrompts';

/**
 * Coque V2.1 : top bar sticky + nav basse mobile.
 * Les rails gauche/droit sont posés par chaque page via <ShellColumns>.
 */
/** Pages encore consultables avec un compte archivé (en plus de l'écran d'archive lui-même). */
const ARCHIVED_ALLOWED: string[] = [URL.v2.archivedAccount, URL.v2.privacy, URL.v2.terms, URL.v2.legalNotice, URL.v2.help, URL.v2.about];

/** Compte archivé : toute autre page renvoie vers l'écran « réactiver / supprimer ». */
function ArchivedGuard() {
  const { user } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const archived = Boolean(user?.archivedAt);
  useEffect(() => {
    if (archived && pathname && !ARCHIVED_ALLOWED.includes(pathname)) router.replace(URL.v2.archivedAccount);
  }, [archived, pathname, router]);
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface print:bg-white">
      <TopBar />
      {/* pb mobile : les CTA restent au-dessus de la nav basse (§4.1) */}
      <main className="pt-14 md:pt-16 pb-20 md:pb-8 print:p-0">{children}</main>
      <MobileBottomNav />
      <AppPrompts />
      <ArchivedGuard />
    </div>
  );
}
