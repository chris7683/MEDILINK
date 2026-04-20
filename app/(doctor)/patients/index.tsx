import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { SearchBar, EmptyState } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { appointmentService, patientService } from '@/src/services';
import { Patient } from '@/src/types';

export default function DoctorPatientsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    setLoading(true);
    const ids = [...new Set([user.id, user.linkedDoctorId?.trim()].filter(Boolean) as string[])];
    appointmentService.getByDoctorIds(ids).then(async apts => {
      // Get unique patient IDs
      const uniqueIds = [...new Set(apts.map(a => a.patientId))];
      const fetched = await Promise.all(uniqueIds.map(id => patientService.getByUserId(id)));
      setPatients(fetched.filter((p): p is Patient => !!p));
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]));

  const filtered = patients.filter(p => {
    if (!search) return true;
    return `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Patients</Text>
      </View>
      <View style={styles.searchWrap}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search patients..." />
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <EmptyState
              icon="people-outline"
              title={search ? 'No patients match your search' : 'No patients yet'}
              description={search ? undefined : 'Patients who book appointments with you will appear here'}
            />
          ) : (
            filtered.map(p => (
              <TouchableOpacity
                key={p.id}
                style={styles.card}
                onPress={() => router.push(`/(doctor)/patients/${p.id}`)}
                activeOpacity={0.7}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{p.firstName[0]}{p.lastName[0]}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{p.firstName} {p.lastName}</Text>
                  <Text style={styles.sub}>
                    {p.gender ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1) : ''}
                    {p.dateOfBirth ? ` · DOB: ${p.dateOfBirth}` : ''}
                  </Text>
                  {p.conditions && p.conditions.length > 0 && (
                    <Text style={styles.condition}>{p.conditions[0]}</Text>
                  )}
                </View>
                {p.bloodType && (
                  <View style={styles.bloodBadge}>
                    <Text style={styles.bloodText}>{p.bloodType}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  searchWrap: { padding: spacing.lg, backgroundColor: colors.white },
  list: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm,
  },
  avatar: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  avatarText: { ...typography.bodyMedium, color: colors.primary },
  info: { flex: 1 },
  name: { ...typography.bodyMedium, color: colors.textPrimary },
  sub: { ...typography.caption, color: colors.textSecondary, marginTop: 2, textTransform: 'capitalize' },
  condition: { ...typography.caption, color: colors.primary, marginTop: 2 },
  bloodBadge: {
    backgroundColor: colors.errorLight, borderRadius: radii.sm,
    paddingHorizontal: spacing.sm, paddingVertical: 2,
  },
  bloodText: { ...typography.caption, color: colors.error, fontWeight: '700' },
});
