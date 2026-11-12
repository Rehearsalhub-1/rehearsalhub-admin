import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../constants/Colors';
import { useAdminStore } from '../stores/adminStore';

interface Props {
  screenName: string;
  allowedScreens?: string[];
}

export default function RestrictedNoticeScreen({ screenName, allowedScreens = [] }: Props) {
  const navigation = useNavigation<any>();
  const signOut = useAdminStore((s) => s.signOut);

  const readableAllowed = allowedScreens
    .map((s) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(', ');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed" size={36} color="#7c3aed" />
        </View>

        <Text style={styles.title}>Screen Restricted</Text>
        <Text style={styles.subtitle}>
          You do not have administrator permissions to access <Text style={styles.highlight}>{screenName}</Text>.
        </Text>

        {allowedScreens.length > 0 && (
          <View style={styles.allowedBox}>
            <Text style={styles.allowedLabel}>Your Allowed Screen{allowedScreens.length > 1 ? 's' : ''}:</Text>
            <Text style={styles.allowedValue}>{readableAllowed}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.navigate('MainTabs')}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={16} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.backBtnText}>Back to Allowed Screen</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() => signOut()}
          activeOpacity={0.7}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: 28,
    alignItems: 'center',
    maxWidth: 360,
    width: '100%',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#f5f3ff',
    borderWidth: 1,
    borderColor: '#ddd6fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  highlight: {
    fontWeight: '700',
    color: '#334155',
  },
  allowedBox: {
    width: '100%',
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 24,
    alignItems: 'center',
  },
  allowedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  allowedValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7c3aed',
    textAlign: 'center',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    width: '100%',
    marginBottom: 12,
  },
  backBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  signOutBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  signOutText: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
  },
});

