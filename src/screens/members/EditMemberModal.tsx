import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './membersStyles';
import type { Member } from '../../hooks/useMembers';

interface EditMemberModalProps {
  visible: boolean;
  member: Member | null;
  onClose: () => void;
  onSave: (updated: {
    firstName: string;
    lastName: string;
    phone: string;
    designation: string;
    role?: Member['role'];
    adminScreens?: string[];
  }) => Promise<void>;
  loading: boolean;
  isChurchMode?: boolean;
}

const AVAILABLE_SCREENS = [
  { id: 'attendance', label: 'Attendance', desc: 'Clock-in, scanner & QR codes', icon: 'calendar-number' },
  { id: 'programs', label: 'Programs', desc: 'Setlists, songs & running order', icon: 'musical-notes' },
  { id: 'master_library', label: 'Master Library', desc: 'Master song library & audio stems', icon: 'library' },
  { id: 'media', label: 'Media', desc: 'Upload & manage media files', icon: 'film' },
  { id: 'schedule', label: 'Schedule', desc: 'Rehearsal timetable & calendar', icon: 'calendar' },
  { id: 'submitted_songs', label: 'Submissions', desc: 'Review singer song submissions', icon: 'file-tray-full' },
  { id: 'members', label: 'Members', desc: 'Choir directory & feature passes', icon: 'people' },
  { id: 'notifications', label: 'Broadcasts', desc: 'Push notifications & announcements', icon: 'notifications' },
  { id: 'churches', label: 'Churches', desc: 'Manage church choir groups', icon: 'business' },
  { id: 'geofence', label: 'Geofence', desc: 'Location radius & coordinates', icon: 'navigate' },
] as const;

export default function EditMemberModal({
  visible,
  member,
  onClose,
  onSave,
  loading,
  isChurchMode = false,
}: EditMemberModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('');
  const [role, setRole] = useState<Member['role']>('member');
  const [adminScreens, setAdminScreens] = useState<string[]>([]);

  useEffect(() => {
    if (member) {
      setFirstName(member.first_name || '');
      setLastName(member.last_name || '');
      setPhone(member.phone || '');
      setDesignation(member.designation || '');
      setRole(member.role || 'member');
      const screens = Array.isArray(member.adminScreens)
        ? member.adminScreens
        : (Array.isArray((member as any)?.admin_screens) ? (member as any)?.admin_screens : []);
      setAdminScreens(screens);
    }
  }, [member]);

  const isTargetHq =
    member?.role === 'hq_admin' ||
    (member as any)?.isHqAdmin === true ||
    (member as any)?.hasHqAccess === true ||
    (member as any)?.has_hq_access === true;

  const toggleScreen = (screenId: string) => {
    setAdminScreens((prev) =>
      prev.includes(screenId) ? prev.filter((s) => s !== screenId) : [...prev, screenId]
    );
  };

  const handlePreset = (screens: string[]) => {
    setAdminScreens(screens);
  };

  const handleSubmit = () => {
    onSave({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      designation: designation.trim(),
      role: isTargetHq ? 'hq_admin' : role,
      adminScreens,
    });
  };

  const selectedCount = adminScreens.length;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalCard, { maxHeight: '92%' }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Member Profile</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalDescription}>
            Update profile details or grant granular admin screen access without hardcoding or giving full permissions.
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748b', marginBottom: 4 }}>FIRST NAME</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. David"
              placeholderTextColor="#94a3b8"
              value={firstName}
              onChangeText={setFirstName}
              autoCapitalize="words"
            />

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748b', marginBottom: 4 }}>LAST NAME</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Kalaya"
              placeholderTextColor="#94a3b8"
              value={lastName}
              onChangeText={setLastName}
              autoCapitalize="words"
            />

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748b', marginBottom: 4 }}>PHONE NUMBER</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. +234 812 345 6789"
              placeholderTextColor="#94a3b8"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748b', marginBottom: 4 }}>VOICE PART / DESIGNATION</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Soprano, Tenor, Alto, Bass"
              placeholderTextColor="#94a3b8"
              value={designation}
              onChangeText={setDesignation}
              autoCapitalize="words"
            />

            {/* MEMBER ROLE */}
            {isTargetHq ? (
              <View style={{ marginBottom: 14, padding: 12, borderRadius: 10, backgroundColor: '#f5f3ff', borderWidth: 1, borderColor: '#ddd6fe' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Ionicons name="shield-checkmark" size={16} color="#7c3aed" />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#6d28d9' }}>HQ Administrator</Text>
                </View>
                <Text style={{ fontSize: 11, color: '#7c3aed', lineHeight: 16 }}>
                  This user holds top-level platform privileges. Appointing them to local churches preserves their HQ Administrator access.
                </Text>
              </View>
            ) : (
              <View style={{ marginBottom: 14 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748b', marginBottom: 6 }}>MEMBER ROLE</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(
                    isChurchMode
                      ? [
                          { id: 'member', label: 'Singer' },
                          { id: 'church_admin', label: 'Church Admin' },
                        ]
                      : [
                          { id: 'member', label: 'Singer' },
                          { id: 'church_admin', label: 'Church Admin' },
                          { id: 'zone_admin', label: 'Zone Admin' },
                        ]
                  ).map(opt => {
                    const isSelected =
                      opt.id === 'zone_admin'
                        ? role === 'zone_admin' || role === 'zone_coordinator'
                        : role === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={{
                          flex: 1,
                          paddingVertical: 10,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: isSelected ? '#7c3aed' : '#e2e8f0',
                          backgroundColor: isSelected ? '#f5f3ff' : '#f8fafc',
                          alignItems: 'center',
                        }}
                        onPress={() => setRole(opt.id as Member['role'])}
                        activeOpacity={0.75}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '700',
                            color: isSelected ? '#7c3aed' : '#475569',
                          }}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* GRANULAR SCREEN PERMISSIONS */}
            <View style={{ marginTop: 4, marginBottom: 12, padding: 12, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="key" size={15} color="#7c3aed" />
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#0f172a' }}>ADMIN SCREEN ACCESS</Text>
                </View>
                {selectedCount > 0 && (
                  <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: selectedCount === 1 ? '#eff6ff' : '#f5f3ff', borderWidth: 1, borderColor: selectedCount === 1 ? '#bfdbfe' : '#ddd6fe' }}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: selectedCount === 1 ? '#1d4ed8' : '#7c3aed' }}>
                      {selectedCount === 1 ? '1 SCREEN (SINGLE MODE)' : `${selectedCount} SCREENS`}
                    </Text>
                  </View>
                )}
              </View>

              <Text style={{ fontSize: 11, color: '#64748b', lineHeight: 16, marginBottom: 10 }}>
                Allow this singer to sign into the Admin app with access <Text style={{ fontWeight: '700', color: '#334155' }}>restricted to only the selected screens</Text>.
              </Text>

              {/* Quick Presets */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                <TouchableOpacity
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 5,
                    borderRadius: 6,
                    backgroundColor: selectedCount === 1 && adminScreens.includes('attendance') ? '#dbeafe' : '#ffffff',
                    borderWidth: 1,
                    borderColor: selectedCount === 1 && adminScreens.includes('attendance') ? '#3b82f6' : '#cbd5e1',
                  }}
                  onPress={() => handlePreset(['attendance'])}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: selectedCount === 1 && adminScreens.includes('attendance') ? '#1d4ed8' : '#475569' }}>
                    🎯 Attendance Only
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 5,
                    borderRadius: 6,
                    backgroundColor: selectedCount === 1 && adminScreens.includes('schedule') ? '#dbeafe' : '#ffffff',
                    borderWidth: 1,
                    borderColor: selectedCount === 1 && adminScreens.includes('schedule') ? '#3b82f6' : '#cbd5e1',
                  }}
                  onPress={() => handlePreset(['schedule'])}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: selectedCount === 1 && adminScreens.includes('schedule') ? '#1d4ed8' : '#475569' }}>
                    📅 Schedule Only
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 5,
                    borderRadius: 6,
                    backgroundColor: selectedCount === 1 && adminScreens.includes('programs') ? '#dbeafe' : '#ffffff',
                    borderWidth: 1,
                    borderColor: selectedCount === 1 && adminScreens.includes('programs') ? '#3b82f6' : '#cbd5e1',
                  }}
                  onPress={() => handlePreset(['programs'])}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: selectedCount === 1 && adminScreens.includes('programs') ? '#1d4ed8' : '#475569' }}>
                    🎵 Programs Only
                  </Text>
                </TouchableOpacity>

                {selectedCount > 0 && (
                  <TouchableOpacity
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 5,
                      borderRadius: 6,
                      backgroundColor: '#fef2f2',
                      borderWidth: 1,
                      borderColor: '#fca5a5',
                    }}
                    onPress={() => handlePreset([])}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#dc2626' }}>
                      Clear (Role Default)
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Screen Checkboxes */}
              <View style={{ gap: 6 }}>
                {AVAILABLE_SCREENS.map((sc) => {
                  const isChecked = adminScreens.includes(sc.id);
                  return (
                    <TouchableOpacity
                      key={sc.id}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingHorizontal: 10,
                        paddingVertical: 8,
                        borderRadius: 8,
                        backgroundColor: isChecked ? '#ffffff' : '#f1f5f9',
                        borderWidth: 1,
                        borderColor: isChecked ? '#7c3aed' : '#e2e8f0',
                      }}
                      onPress={() => toggleScreen(sc.id)}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                        <Ionicons
                          name={sc.icon as any}
                          size={16}
                          color={isChecked ? '#7c3aed' : '#94a3b8'}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: isChecked ? '#0f172a' : '#475569' }}>
                            {sc.label}
                          </Text>
                          <Text style={{ fontSize: 10, color: '#94a3b8' }} numberOfLines={1}>
                            {sc.desc}
                          </Text>
                        </View>
                      </View>
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          backgroundColor: isChecked ? '#7c3aed' : '#ffffff',
                          borderWidth: 1,
                          borderColor: isChecked ? '#7c3aed' : '#cbd5e1',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {isChecked && <Ionicons name="checkmark" size={14} color="#ffffff" />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Helpful Mode Explanation */}
              <View style={{ marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#e2e8f0' }}>
                {selectedCount === 1 ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="flash" size={13} color="#2563eb" />
                    <Text style={{ fontSize: 11, color: '#1d4ed8', fontWeight: '600', flex: 1 }}>
                      Single Screen Mode: Singer launches directly into this screen with zero bottom tabs or distractions.
                    </Text>
                  </View>
                ) : selectedCount > 1 ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="lock-closed" size={13} color="#7c3aed" />
                    <Text style={{ fontSize: 11, color: '#6d28d9', fontWeight: '600', flex: 1 }}>
                      Restricted Mode: Singer tab bar will strictly show only these {selectedCount} screens.
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="globe-outline" size={13} color="#64748b" />
                    <Text style={{ fontSize: 11, color: '#64748b', flex: 1 }}>
                      Standard Role Access: Permissions follow the Member Role above.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalActionsRow}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={onClose}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.modalCancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalSubmitBtn, loading && styles.btnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.modalSubmitBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
