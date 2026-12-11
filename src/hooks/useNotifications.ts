import { useState, useCallback, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useZoneContext } from '../context/ZoneContext';
import { useWebSocket } from './useWebSocket';

export function useNotifications() {
  const { adminUser } = useAuth();
  const { activeZone } = useZoneContext();

  const [sentHistory, setSentHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [refreshingHistory, setRefreshingHistory] = useState(false);

  const [inbox, setInbox] = useState<any[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [refreshingInbox, setRefreshingInbox] = useState(false);

  const fetchSentHistory = useCallback(async () => {
    try {
      const res = await api.notifications.getSent();
      if (res?.data && Array.isArray(res.data)) {
        setSentHistory(res.data);
      }
    } catch (err) {
      console.warn('[useNotifications] fetchSentHistory:', err);
    } finally {
      setLoadingHistory(false);
      setRefreshingHistory(false);
    }
  }, []);

  const fetchInbox = useCallback(async () => {
    try {
      const res = await api.notifications.getAll(activeZone?.id);
      if (res?.data && Array.isArray(res.data)) {
        setInbox(res.data);
      }
    } catch (err) {
      console.warn('[useNotifications] fetchInbox:', err);
    } finally {
      setLoadingInbox(false);
      setRefreshingInbox(false);
    }
  }, [activeZone?.id]);

  useEffect(() => {
    if (adminUser?.id) {
      fetchInbox();
    }
  }, [adminUser?.id, fetchInbox]);

  useWebSocket(
    'notifications',
    adminUser?.id || '',
    () => {
      fetchInbox();
    },
    Boolean(adminUser?.id)
  );

  const unreadInboxCount = useMemo(
    () => inbox.filter((n) => !n.isRead && !n.is_read).length,
    [inbox]
  );

  /** Call this when the History tab becomes active */
  const loadHistory = useCallback(() => {
    setLoadingHistory(true);
    fetchSentHistory();
  }, [fetchSentHistory]);

  const refreshHistory = useCallback(() => {
    setRefreshingHistory(true);
    fetchSentHistory();
  }, [fetchSentHistory]);

  const loadInbox = useCallback(() => {
    setLoadingInbox(true);
    fetchInbox();
  }, [fetchInbox]);

  const refreshInbox = useCallback(() => {
    setRefreshingInbox(true);
    fetchInbox();
  }, [fetchInbox]);

  const markInboxRead = useCallback((id: string) => {
    setInbox((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true, is_read: true } : n)));
    api.notifications.markRead(id, true).catch(() => {});
  }, []);

  const markAllInboxRead = useCallback(() => {
    setInbox((prev) => prev.map((n) => ({ ...n, isRead: true, is_read: true })));
    api.notifications.markAllRead().catch(() => {});
  }, []);

  return {
    sentHistory,
    loadingHistory,
    refreshingHistory,
    loadHistory,
    refreshHistory,
    inbox,
    unreadInboxCount,
    loadingInbox,
    refreshingInbox,
    loadInbox,
    refreshInbox,
    markInboxRead,
    markAllInboxRead,
  };
}
