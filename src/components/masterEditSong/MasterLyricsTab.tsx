import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LyricsFormattingToolbar from '../LyricsFormattingToolbar';
import { styles } from './masterEditSongStyles';

interface MasterLyricsTabProps {
  lyrics: string;
  setLyrics: (val: string) => void;
  lyricsSelection: { start: number; end: number };
  setLyricsSelection: (val: { start: number; end: number }) => void;
  solfa: string;
  setSolfa: (val: string) => void;
  conductorDocUrl?: string;
  setConductorDocUrl?: (val: string) => void;
  onPickDocument?: () => void;
  history: string;
  setHistory: (val: string) => void;
  onOpenHistory?: () => void;
  historyCount?: number;
}

export default function MasterLyricsTab({
  lyrics,
  setLyrics,
  lyricsSelection,
  setLyricsSelection,
  solfa,
  setSolfa,
  conductorDocUrl = '',
  setConductorDocUrl,
  onPickDocument,
  history,
  setHistory,
  onOpenHistory,
  historyCount,
}: MasterLyricsTabProps) {
  const lyricsCharCount = lyrics.length;
  const lyricsLines = lyrics ? lyrics.split('\n').length : 0;

  return (
    <View style={styles.tabSection}>
      {/* ── 1. Lyrics ────────────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeaderWithIcon}>
          <View style={styles.cardIconBadge}>
            <Ionicons name="document-text" size={17} color="#7c3aed" />
          </View>
          <View style={styles.cardHeaderTitles}>
            <Text style={styles.cardSectionTitle}>Lyrics</Text>
          </View>
          {lyricsCharCount > 0 && (
            <Text style={styles.charCountText}>
              {lyricsLines} lines • {lyricsCharCount} chars
            </Text>
          )}
        </View>

        <LyricsFormattingToolbar
          value={lyrics}
          onChangeText={setLyrics}
          selection={lyricsSelection}
        />
        <TextInput
          style={styles.multilineInput}
          placeholder="Song lyrics..."
          placeholderTextColor="#94a3b8"
          value={lyrics}
          onChangeText={setLyrics}
          onSelectionChange={e => setLyricsSelection(e.nativeEvent.selection)}
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
        />
      </View>

      {/* ── 2. Tonic Solfa / Conductor's Guide ──────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeaderWithIcon}>
          <View style={[styles.cardIconBadge, { backgroundColor: '#f0fdf4', borderColor: '#dcfce7' }]}>
            <Ionicons name="musical-notes" size={17} color="#16a34a" />
          </View>
          <View style={styles.cardHeaderTitles}>
            <Text style={styles.cardSectionTitle}>Tonic Solfa / Conductor's Guide</Text>
          </View>
        </View>

        {setConductorDocUrl && (
          <View style={{ marginBottom: 12, padding: 10, backgroundColor: '#f8fafc', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Ionicons name="document-attach-outline" size={14} color="#16a34a" />
                <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#0f172a' }}>
                  Document Link / Web Preview
                </Text>
              </View>
              {onPickDocument && (
                <TouchableOpacity
                  onPress={onPickDocument}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#f0fdf4',
                    paddingHorizontal: 9,
                    paddingVertical: 4,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: '#bbf7d0',
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cloud-upload-outline" size={13} color="#16a34a" style={{ marginRight: 4 }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#16a34a' }}>
                    Import / Pick Doc
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TextInput
                style={[styles.multilineInput, { flex: 1, minHeight: 38, paddingVertical: 8, fontSize: 12.5 }]}
                value={conductorDocUrl}
                onChangeText={setConductorDocUrl}
                placeholder="Paste doc URL (Google Doc, PDF, Drive) or tap Import..."
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {conductorDocUrl ? (
                <TouchableOpacity
                  onPress={() => setConductorDocUrl('')}
                  style={{ marginLeft: 8, padding: 4 }}
                >
                  <Ionicons name="close-circle" size={18} color="#94a3b8" />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        )}

        <TextInput
          style={styles.multilineInput}
          placeholder="Solfa notes (e.g. d:r:m | f:s:l)..."
          placeholderTextColor="#94a3b8"
          value={solfa}
          onChangeText={setSolfa}
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
        />
      </View>

      {/* ── 3. Background Notes & History ────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeaderWithIcon}>
          <View style={[styles.cardIconBadge, { backgroundColor: '#eff6ff', borderColor: '#dbeafe' }]}>
            <Ionicons name="time-outline" size={17} color="#2563eb" />
          </View>
          <View style={styles.cardHeaderTitles}>
            <Text style={styles.cardSectionTitle}>Background Notes</Text>
          </View>
          {history.length > 0 && (
            <Text style={styles.charCountText}>
              {history.length} chars
            </Text>
          )}
        </View>

        <TextInput
          style={[styles.multilineInput, { minHeight: 110 }]}
          placeholder="Inspiration, program dates, composer notes..."
          placeholderTextColor="#94a3b8"
          value={history}
          onChangeText={setHistory}
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
        />

        {onOpenHistory && (
          <TouchableOpacity
            style={styles.historyActionBtn}
            onPress={onOpenHistory}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="time" size={16} color="#6366f1" />
              <Text style={styles.historyActionBtnText}>Revision History</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={styles.historyCountPill}>
                <Text style={styles.historyCountPillText}>{historyCount || 0}</Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color="#64748b" />
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
