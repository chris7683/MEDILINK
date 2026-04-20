import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '@/src/theme';
import { MedicationCard, EmptyState } from '@/src/components';
import { medicationService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Medication } from '@/src/types';

export default function PatientMedicationsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    setLoading(true);
    medicationService.getByPatient(user.id)
      .then(setMedications)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Medications</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {medications.length === 0 ? (
            <EmptyState icon="medkit-outline" title="No medications" description="Your prescribed medications will appear here." />
          ) : (
            medications.map(med => (
              <MedicationCard
                key={med.id}
                name={med.name}
                dosage={med.dosage}
                frequency={med.frequency}
                adherence={med.adherenceRate ?? 0}
                onPress={() => router.push(`/(patient)/medications/${med.id}`)}
              />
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
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
});
