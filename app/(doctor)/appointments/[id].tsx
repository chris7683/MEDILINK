import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, Badge, PrimaryButton, SecondaryButton } from '@/src/components';
import { appointmentService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Appointment } from '@/src/types';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';

export default function DoctorAppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [apt, setApt] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    appointmentService.getById(id).then(data => {
      setApt(data ?? null);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status: Appointment['status']) => {
    if (!apt) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'appointments', apt.id), { status });
      setApt(prev => prev ? { ...prev, status } : prev);
    } catch {
      Alert.alert('Error', 'Could not update appointment status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleComplete = () => {
    Alert.alert('Mark Complete', 'Mark this appointment as completed?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: () => updateStatus('completed') },
    ]);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Appointment', 'Are you sure you want to cancel?', [
      { text: 'No', style: 'cancel' },
      { text: 'Cancel Appointment', style: 'destructive', onPress: () => updateStatus('cancelled') },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Appointment" showBack onBack={() => router.back()} />
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      </SafeAreaView>
    );
  }

  if (!apt) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Appointment" showBack onBack={() => router.back()} />
        <View style={styles.center}><Text style={styles.emptyText}>Appointment not found</Text></View>
      </SafeAreaView>
    );
  }

  const statusColors: Record<string, { bg: string; text: string }> = {
    upcoming: { bg: colors.primaryLight, text: colors.primary },
    completed: { bg: colors.successLight, text: colors.success },
    cancelled: { bg: colors.errorLight, text: colors.error },
  };
  const sc = statusColors[apt.status] ?? statusColors.upcoming;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Appointment Details" showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>

        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardTitle}>{apt.type}</Text>
            <Badge label={apt.status} bgColor={sc.bg} textColor={sc.text} />
          </View>
          {[
            { icon: 'person-outline' as const, text: apt.patientName },
            { icon: 'calendar-outline' as const, text: apt.date },
            { icon: 'time-outline' as const, text: `${apt.time} (${apt.duration} min)` },
          ].map((row, i) => (
            <View key={i} style={styles.detail}>
              <Ionicons name={row.icon} size={16} color={colors.textSecondary} />
              <Text style={styles.detailText}>{row.text}</Text>
            </View>
          ))}
          {apt.notes ? (
            <View style={styles.notes}>
              <Text style={styles.notesLabel}>Patient Notes</Text>
              <Text style={styles.notesText}>{apt.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Actions */}
        {apt.status === 'upcoming' && (
          <View style={styles.actionsCard}>
            <Text style={styles.actionsTitle}>Actions</Text>
            {updating ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <>
                <PrimaryButton title="Mark as Completed" onPress={handleComplete} />
                <SecondaryButton title="Cancel Appointment" onPress={handleCancel} style={{ marginTop: spacing.md }} />
              </>
            )}
          </View>
        )}

        {/* Referral & Prescription */}
        <View style={styles.actionsCard}>
          <Text style={styles.actionsTitle}>Issue</Text>
          <TouchableOpacity
            style={styles.issueBtn}
            onPress={() => router.push({
              pathname: '/(doctor)/referral/new',
              params: { patientId: apt.patientId, patientName: apt.patientName },
            })}
          >
            <Ionicons name="arrow-redo-outline" size={20} color={colors.primary} />
            <Text style={styles.issueBtnText}>Issue Referral (Lab / Radiology)</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.issueBtn, { marginTop: spacing.sm }]}
            onPress={() => router.push({
              pathname: '/(doctor)/patients/' + apt.patientId + '/medications/new',
              params: { patientName: apt.patientName },
            })}
          >
            <Ionicons name="medkit-outline" size={20} color={colors.success} />
            <Text style={styles.issueBtnText}>Issue Prescription</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl, ...shadows.sm },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  detail: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  detailText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },
  notes: { marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider },
  notesLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.xs },
  notesText: { ...typography.body, color: colors.textPrimary },
  actionsCard: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm },
  actionsTitle: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.md },
  issueBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.background, borderRadius: radii.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  issueBtnText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
