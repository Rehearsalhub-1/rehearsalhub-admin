import { useState, useCallback, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { useZoneContext } from '../context/ZoneContext';
import { api } from '../services/api';
import { useWebSocket } from './useWebSocket';
import { SongSubmission, SongSubmissionMessage } from '../components/SubmissionReviewModal';

export type { SongSubmission };

export function useSubmissions() {
  const { activeZone } = useZoneContext();

  const [songs, setSongs] = useState<SongSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async () => {
    try {
      const result = await api.submittedSongs.getAll(activeZone?.id);
      const list = Array.isArray(result?.data) ? result.data : [];
      list.sort((a: SongSubmission, b: SongSubmission) => {
        const aTime = a.lastActionAt || a.updatedAt || a.createdAt || '';
        const bTime = b.lastActionAt || b.updatedAt || b.createdAt || '';
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      });
      setSongs(list);
    } catch (e) {
      console.warn('[useSubmissions] fetch:', e);
      setSongs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeZone?.id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  // Live refresh whenever a song is submitted, updated, approved, rejected, or replied to
  useWebSocket('submitted_song', 'all', () => {
    fetch();
  }, true);

  // Audio cleanup ref — managed here so the screen just calls toggleAudio
  const soundRef = useRef<any>(null);

  const refetch = useCallback(() => {
    setRefreshing(true);
    fetch();
  }, [fetch]);

  // ── Optimistic mutators ────────────────────────────────────────────────────
  const approveSong = useCallback(async (id: string) => {
    const previous = songs;
    setSongs(prev =>
      prev.map(s => (s.id === id ? { ...s, status: 'approved', isUpdated: false, hasNewUserReply: false, adminSeen: true } : s))
    );
    try {
      await api.submittedSongs.approve(id);
    } catch (err: any) {
      setSongs(previous);
      Alert.alert('Approve Failed', err?.message || 'Could not approve song. Please try again.');
    }
  }, [songs]);

  const rejectSong = useCallback(async (id: string, notes: string) => {
    const previous = songs;
    setSongs(prev =>
      prev.map(s =>
        s.id === id
          ? { ...s, status: 'rejected', rejectNotes: notes, isUpdated: false, hasNewUserReply: false, adminSeen: true }
          : s
      )
    );
    try {
      await api.submittedSongs.reject(id, notes);
    } catch (err: any) {
      setSongs(previous);
      Alert.alert('Reject Failed', err?.message || 'Could not reject song. Please try again.');
    }
  }, [songs]);

  const markSeen = useCallback((id: string) => {
    setSongs(prev =>
      prev.map(s =>
        s.id === id ? { ...s, isUpdated: false, hasNewUserReply: false, adminSeen: true } : s
      )
    );
    api.submittedSongs.markSeen(id).catch(() => {});
  }, []);

  const deleteSong = useCallback(async (id: string) => {
    const previous = songs;
    setSongs(prev => prev.filter(s => s.id !== id));
    try {
      await api.submittedSongs.delete(id);
    } catch (err: any) {
      setSongs(previous);
      console.error('[useSubmissions:delete]', err);
      Alert.alert('Delete Failed', err?.message || 'Could not delete song. Please try again.');
    }
  }, [songs]);

  const addMessage = useCallback((songId: string, message: SongSubmissionMessage) => {
    setSongs(prev =>
      prev.map(s => {
        if (s.id !== songId) return s;
        return { ...s, conversation: [...(s.conversation || []), message], hasNewUserReply: false, adminSeen: true };
      })
    );
    api.submittedSongs
      .reply(songId, message.message, message.senderName, message.replyTo)
      .catch(() => {});
  }, []);

  return {
    songs,
    loading,
    refreshing,
    soundRef,
    refetch,
    approveSong,
    rejectSong,
    markSeen,
    deleteSong,
    addMessage,
    setSongs,
  };
}
