import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAdminStore } from '../stores/adminStore';

export default function RestrictedHeader() {
  const session = useAdminStore((s) => s.session);
  const signOut = useAdminStore((s) => s.signOut);

  if (!session?.adminScreens || session.adminScreens.length === 0) {
    return null;
  }

  const screenCount = session.adminScreens.length;
  const isSingle = screenCount === 1;

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.banner}>
      <View style={styles.left}>
        <View style={[styles.badge, isSingle ? styles.badgeSingle : styles.badgeMulti]}>
          <Ionicons
            name={isSingle ? 'radio-button-on' : 'shield-checkmark'}
            size={11}
            color={isSingle ? '#2563eb' : '#7c3aed'}
          />
          <Text style={[styles.badgeText, isSingle ? styles.badgeTextSingle : styles.badgeTextMulti]}>
            {isSingle ? 'Single Screen Mode' : `${screenCount} Screens`}
          </Text>
        </View>
        <Text style={styles.scopeText} numberOfLines={1}>
          {session.name} • {session.churchName || session.zoneName || 'Admin'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.signOutBtn}
        onPress={handleSignOut}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="log-out-outline" size={13} color="#dc2626" />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeSingle: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  badgeMulti: {
    backgroundColor: '#f5f3ff',
    borderColor: '#ddd6fe',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextSingle: {
    color: '#1d4ed8',
  },
  badgeTextMulti: {
    color: '#6d28d9',
  },
  scopeText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  signOutText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#dc2626',
  },
});

