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
    // Redirection faite ici (adresse relative au site) : ne dépend pas de NEXTAUTH_URL, dont une valeur
    // erronée sur l'hébergeur envoyait vers une adresse inexistante.
    try { await signOut({ redirect: false }); } catch { /* session déjà fermée */ }
    window.location.href = URL.v2.feed;
  }, []);
}
