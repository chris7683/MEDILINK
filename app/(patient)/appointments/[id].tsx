import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, Badge, SecondaryButton, PrimaryButton } from '@/src/components';
import { appointmentService, messageService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Appointment } from '@/src/types';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  upcoming:  { bg: colors.primaryLight, text: colors.primary },
  completed: { bg: colors.successLight, text: colors.success },
  cancelled: { bg: colors.errorLight,   text: colors.error },
};

export default function PatientAppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [apt, setApt] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [messaging, setMessaging] = useState(false);

  useEffect(() => {
    if (!id) return;
    appointmentService.getById(id)
      .then(a => { if (a) setApt(a); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleMessageDoctor = async () => {
    if (!user || !apt) return;
    setMessaging(true);
    try {
      const myName = `${user.firstName} ${user.lastName}`;
      const cid = await messageService.getOrCreateConversation(
        user.id, myName, apt.doctorId, apt.doctorName,
      );
      router.push(`/(patient)/messages/${cid}`);
    } catch {
      Alert.alert('Error', 'Could not open conversation.');
    } finally {
      setMessaging(false);
    }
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

  const sc = STATUS_COLORS[apt.status] ?? STATUS_COLORS.upcoming;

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
            { icon: 'medical-outline' as const, text: apt.doctorName },
            { icon: 'calendar-outline' as const, text: apt.date },
            { icon: 'time-outline' as const, text: `${apt.time} (${apt.duration} min)` },
          ].map((item, i) => (
            <View key={i} style={styles.detail}>
              <Ionicons name={item.icon} size={16} color={colors.textSecondary} />
              <Text style={styles.detailText}>{item.text}</Text>
            </View>
          ))}

          {apt.notes ? (
            <View style={styles.notes}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{apt.notes}</Text>
            </View>
          ) : null}
        </View>

        {apt.status !== 'cancelled' && (
          <PrimaryButton
            title={messaging ? 'Opening...' : 'Message Doctor'}
            onPress={handleMessageDoctor}
            style={{ marginTop: spacing.lg }}
          />
        )}

        {apt.status === 'upcoming' && (
          <SecondaryButton
            title="Cancel Appointment"
            style={{ marginTop: spacing.md }}
            onPress={() =>
              Alert.alert(
                'Cancel Appointment',
                'Are you sure you want to cancel this appointment?',
                [
                  { text: 'No', style: 'cancel' },
                  {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await appointmentService.update(apt.id, { status: 'cancelled' });
                        setApt({ ...apt, status: 'cancelled' });
                      } catch {
                        Alert.alert('Error', 'Could not cancel appointment. Please try again.');
                      }
                    },
                  },
                ],
              )
            }
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl, ...shadows.md },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  detail: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  detailText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },
  notes: { marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider },
  notesLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.xs },
  notesText: { ...typography.body, color: colors.textPrimary },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
