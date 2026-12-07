import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import { messagingService } from '@/services/messaging.service';
import type { Conversation, Message } from '@/types';
import { tr } from '@/language/i18n';
import { playMessageSound } from '@/lib/notifications';
import { COUNTERS_REFRESH_EVENT } from '@/hooks/useCounters';

const POLL_MS = 4000;
const CONVERSATION_EVERY = 5;
const PAGE = 30;

/** Message affiché localement avant confirmation serveur. */
export type UiMessage = Message & { local?: 'sending' | 'failed'; file?: File };

const isLocal = (m: UiMessage) => m.id.startsWith('local-');

/**
 * Conversation ouverte : historique paginé, nouveaux messages (polling),
 * envoi optimiste avec relance, lecture et blocage.
 */
export function useConversation(id: string, onActivity: (c: Partial<Conversation>) => void) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [olderCursor, setOlderCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesRef = useRef<UiMessage[]>([]);
  messagesRef.current = messages;
  const onActivityRef = useRef(onActivity);
  onActivityRef.current = onActivity;

  const markRead = useCallback(() => {
    messagingService.markRead(id)
      // Messages et notifications de la conversation lus : badges du header mis à jour tout de suite
      .then(() => window.dispatchEvent(new Event(COUNTERS_REFRESH_EVENT)))
      .catch(() => { /* non bloquant */ });
    onActivityRef.current({ unreadCount: 0 });
  }, [id]);

  // Chargement initial
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setError(null);
    setMessages([]);
    Promise.all([messagingService.get(id), messagingService.messages(id, { limit: PAGE })])
      .then(([conv, page]) => {
        if (cancelled) return;
        setConversation(conv);
        setMessages(page.items);
        setOlderCursor(page.nextCursor);
        // Toujours à l'ouverture : lit aussi les notifications « Nouveau message » de cette conversation
        markRead();
      })
      .catch((e) => {
        if (cancelled) return;
        if (e instanceof ApiError && (e.status === 404 || e.status === 403)) setNotFound(true);
        else setError(e instanceof Error ? e.message : tr('messages.errors.load'));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, markRead]);

  // Nouveaux messages + état de la conversation (blocage, en ligne)
  useEffect(() => {
    if (loading || notFound) return;
    let ticks = 0;
    const tick = async () => {
      if (document.visibilityState !== 'visible') return;
      // Messages toutes les 4 s ; état de la conversation (en ligne, blocage) une fois sur 5 (20 s) : moitié moins de requêtes
      const withConversation = ticks % CONVERSATION_EVERY === 0;
      ticks += 1;
      const confirmed = messagesRef.current.filter((m) => !isLocal(m));
      const lastId = confirmed[confirmed.length - 1]?.id;
      try {
        const [page, conv] = await Promise.all([
          messagingService.messages(id, lastId ? { after: lastId } : { limit: PAGE }),
          withConversation ? messagingService.get(id) : Promise.resolve(null),
        ]);
        if (conv) setConversation(conv);
        if (page.items.length) {
          // Message reçu pendant que la conversation est ouverte : « ding »
          const known = new Set(messagesRef.current.map((m) => m.id));
          if (page.items.some((m) => !m.fromMe && !known.has(m.id))) playMessageSound();
          setMessages((prev) => {
            const known = new Set(prev.map((m) => m.id));
            const fresh = page.items.filter((m) => !known.has(m.id));
            return fresh.length ? [...prev, ...fresh] : prev;
          });
          if (page.items.some((m) => !m.fromMe)) markRead();
        }
      } catch { /* réessai au tick suivant */ }
    };
    const t = setInterval(tick, POLL_MS);
    return () => clearInterval(t);
  }, [id, loading, notFound, markRead]);

  const loadOlder = useCallback(async () => {
    if (!olderCursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const page = await messagingService.messages(id, { before: olderCursor, limit: PAGE });
      setMessages((prev) => [...page.items, ...prev]);
      setOlderCursor(page.nextCursor);
    } finally {
      setLoadingOlder(false);
    }
  }, [id, olderCursor, loadingOlder]);

  const deliver = useCallback(async (localId: string, text: string, file?: File) => {
    try {
      const sent = await messagingService.send(id, text, file);
      setMessages((prev) => prev.map((m) => (m.id === localId ? sent : m)));
      onActivityRef.current({
        updatedAt: sent.createdAt,
        lastMessage: { text: sent.text ?? tr('messages.photo'), fromMe: true, createdAt: sent.createdAt },
      });
      return null;
    } catch (e) {
      setMessages((prev) => prev.map((m) => (m.id === localId ? { ...m, local: 'failed' } : m)));
      if (e instanceof ApiError && e.status === 429) return tr('messages.errors.tooMany');
      return e instanceof Error ? e.message : tr('messages.errors.notSent');
    }
  }, [id]);

  /** Envoi optimiste. Renvoie un message d'erreur lisible, ou null. */
  const send = useCallback((text: string, file?: File) => {
    const localId = `local-${Date.now()}`;
    const optimistic: UiMessage = {
      id: localId, conversationId: id, kind: file ? 'image' : 'text', fromMe: true,
      text: text || undefined, createdAt: new Date().toISOString(), local: 'sending', file,
      ...(file ? { image: { url: globalThis.URL.createObjectURL(file) } } : {}),
    };
    setMessages((prev) => [...prev, optimistic]);
    return deliver(localId, text, file);
  }, [id, deliver]);

  const retry = useCallback((m: UiMessage) => {
    setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, local: 'sending' } : x)));
    return deliver(m.id, m.text ?? '', m.file);
  }, [deliver]);

  const setBlocked = useCallback(async (blocked: boolean) => {
    const conv = await messagingService.setBlocked(id, blocked);
    setConversation(conv);
    onActivityRef.current({ blockedByMe: conv.blockedByMe });
  }, [id]);

  return { conversation, messages, loading, notFound, error, hasOlder: !!olderCursor, loadingOlder, loadOlder, send, retry, setBlocked };
}
