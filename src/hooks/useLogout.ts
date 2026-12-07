import { useCallback } from 'react';
import { signOut } from 'next-auth/react';
import { clearTokens } from '@/lib/api';
import { authService } from '@/services/auth.service';
import URL from '@/utilis/url/url_front';

/** Déconnexion complète : tokens API + session NextAuth, retour au feed. */
export function useLogout() {
  return useCallback(async () => {
    // Ferme la session de cet appareil côté serveur (sans bloquer plus de 3 s si le réseau est lent)
    await Promise.race([authService.logout(), new Promise((r) => setTimeout(r, 3000))]);
    clearTokens();
    await signOut({ callbackUrl: URL.v2.feed });
  }, []);
}
