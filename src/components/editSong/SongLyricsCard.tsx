import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LyricsFormattingToolbar from '../LyricsFormattingToolbar';
import { styles } from './editSongStyles';

export interface SongLyricsCardProps {
  activeTab: string;
  songLyrics: string;
  setSongLyrics: (val: string) => void;
  lyricsSelection: { start: number; end: number };
  setLyricsSelection: (val: { start: number; end: number }) => void;
  handleAddHistory: (type: string) => void;
  songSolfas: string;
  setSongSolfas: (val: string) => void;
  songNotation: string;
  setSongNotation: (val: string) => void;
  conductorDocUrl?: string;
  setConductorDocUrl?: (val: string) => void;
  handleOpenMediaSelector?: (target: string, type?: 'audio' | 'image' | 'document') => void;
}

export default function SongLyricsCard({
  activeTab,
  songLyrics,
  setSongLyrics,
  lyricsSelection,
  setLyricsSelection,
  handleAddHistory,
  songSolfas,
  setSongSolfas,
  songNotation,
  setSongNotation,
  conductorDocUrl = '',
  setConductorDocUrl,
  handleOpenMediaSelector,
}: SongLyricsCardProps) {
  return (
    <>
      {/* Card 5: Song Lyrics */}
      <View style={styles.cardWhiteWithHeader}>
        <View style={styles.cardWhiteHeaderBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={[styles.dotMarker, { backgroundColor: '#3b82f6' }]} />
            <Text style={styles.cardHeaderTitle}>Song Lyrics</Text>
          </View>
          <TouchableOpacity
            style={styles.addHistoryBtn}
            onPress={() => handleAddHistory('lyrics')}
          >
            <Ionicons name="time-outline" size={13} color="#475569" style={{ marginRight: 4 }} />
            <Text style={styles.addHistoryBtnText}>History</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardWhiteBody}>
          <LyricsFormattingToolbar
            value={songLyrics}
            onChangeText={setSongLyrics}
            selection={lyricsSelection}
          />

          <TextInput
            style={[
              styles.inputPrimary,
              styles.multilineEditor,
              activeTab === 'lyrics' && styles.multilineEditorTabActive,
            ]}
            multiline
            scrollEnabled={false}
            numberOfLines={activeTab === 'lyrics' ? 18 : 8}
            textAlignVertical="top"
            value={songLyrics}
            onChangeText={setSongLyrics}
            onSelectionChange={e => setLyricsSelection(e.nativeEvent.selection)}
            placeholder={`Enter complete song lyrics here...\n\nExample:\nVerse 1:\n[Your verse lyrics here]\n\nChorus:\n[Your chorus lyrics here]`}
            placeholderTextColor="#94a3b8"
          />
        </View>
      </View>

      {/* Card 6: Conductor's Guide & Solfa Notation */}
      <View style={{ gap: 16, marginTop: 16 }}>
        {/* Conductor's Guide Notation */}
        <View style={styles.cardWhiteWithHeader}>
          <View style={styles.cardWhiteHeaderBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.dotMarker, { backgroundColor: '#10b981' }]} />
              <Text style={styles.cardHeaderTitle}>Conductor's Guide Notation</Text>
            </View>
            <TouchableOpacity
              style={styles.addHistoryBtn}
              onPress={() => handleAddHistory('solfas')}
            >
              <Ionicons name="time-outline" size={13} color="#475569" style={{ marginRight: 4 }} />
              <Text style={styles.addHistoryBtnText}>Add History</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardWhiteBody}>
            {/* Document Link / Web Preview Import */}
            {setConductorDocUrl && (
              <View style={{ marginBottom: 14, padding: 10, backgroundColor: '#f8fafc', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Ionicons name="document-attach-outline" size={14} color="#059669" />
                    <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#0f172a' }}>
                      Document Link / Web Preview
                    </Text>
                  </View>
                  {handleOpenMediaSelector && (
                    <TouchableOpacity
                      onPress={() => handleOpenMediaSelector('conductorDoc', 'document')}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#ecfdf5',
                        paddingHorizontal: 9,
                        paddingVertical: 4,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: '#a7f3d0',
                      }}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="cloud-upload-outline" size={13} color="#059669" style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#059669' }}>
                        Import / Pick Doc
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TextInput
                    style={[styles.inputPrimary, { flex: 1, fontSize: 12.5, paddingVertical: 8 }]}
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

            <View style={styles.helperBanner}>
              <Text style={styles.helperBannerText}>
                Rich text editor - Use the toolbar above to format your solfas
              </Text>
            </View>

            <TextInput
              style={[styles.inputPrimary, styles.multilineEditor, styles.fontMono]}
              multiline
              scrollEnabled={false}
              numberOfLines={5}
              textAlignVertical="top"
              value={songSolfas}
              onChangeText={setSongSolfas}
              placeholder={`Enter solfas notation here...\n\nExample:\nDo Re Mi Fa Sol La Ti Do\nDo Re Mi Fa Sol La Ti Do`}
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>

        {/* Solfa Notation */}
        <View style={styles.cardWhiteWithHeader}>
          <View style={styles.cardWhiteHeaderBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.dotMarker, { backgroundColor: '#f59e0b' }]} />
              <Text style={styles.cardHeaderTitle}>Solfa Notation</Text>
            </View>
            <TouchableOpacity
              style={styles.addHistoryBtn}
              onPress={() => handleAddHistory('notation')}
            >
              <Ionicons name="time-outline" size={13} color="#475569" style={{ marginRight: 4 }} />
              <Text style={styles.addHistoryBtnText}>Add History</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardWhiteBody}>
            <View style={styles.helperBanner}>
              <Text style={styles.helperBannerText}>
                Rich text editor - Enter the primary Solfas notation here
              </Text>
            </View>

            <TextInput
              style={[styles.inputPrimary, styles.multilineEditor, styles.fontMono]}
              multiline
              scrollEnabled={false}
              numberOfLines={5}
              textAlignVertical="top"
              value={songNotation}
              onChangeText={setSongNotation}
              placeholder="Enter solfas notation (primary version) here..."
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>
      </View>
    </>
  );
}
