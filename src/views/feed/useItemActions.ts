import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

import URL from '@/utilis/url/url_front';
import { tr } from '@/language/i18n';
import { useRole } from '@/hooks/useRole';
import { ApiError } from '@/lib/api';
import { savedService } from '@/services/saved.service';
import type { FeedItem } from '@/types';
import { itemHref } from './components/FeedCard';

/** Actions communes des cartes : enregistrer (optimiste) et partager. */
export function useItemActions(
  updateItem: (id: string, patch: Partial<FeedItem>) => void,
  showToast: (msg: string) => void,
) {
  const router = useRouter();
  const { isAuthenticated } = useRole();

  const onToggleSave = useCallback(async (item: FeedItem) => {
    if (!isAuthenticated) {
      router.push(URL.auth.loginThen(window.location.pathname + window.location.search));
      return;
    }
    updateItem(item.id, { isFavorite: !item.isFavorite });
    try {
      const res = await savedService.toggle(item.id, item.universe, item.isFavorite);
      updateItem(item.id, { isFavorite: res.isFavorite });
      showToast(res.isFavorite ? tr('feed.toast.saved') : tr('feed.toast.unsaved'));
    } catch (e) {
      updateItem(item.id, { isFavorite: item.isFavorite });
      showToast(e instanceof ApiError && e.code === 'NOT_AVAILABLE' ? tr('feed.toast.favoritesSoon') : tr('feed.toast.saveFailed'));
    }
  }, [isAuthenticated, router, updateItem, showToast]);

  const onShare = useCallback(async (item: FeedItem) => {
    const url = `${window.location.origin}${itemHref(item)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast(tr('feed.toast.linkCopied'));
      }
    } catch { /* partage annulé */ }
  }, [showToast]);

  return { onToggleSave, onShare };
}
