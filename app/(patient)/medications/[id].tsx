import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader } from '@/src/components';
import { medicationService, doseLogService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Medication, DoseLog } from '@/src/types';

export default function MedicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [med, setMed] = useState<Medication | null>(null);
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const todayLog = logs.find(l => l.date === today);

  useEffect(() => {
    if (!id || !user) return;
    Promise.all([
      medicationService.getById(id),
      doseLogService.getByMedication(id),
    ]).then(async ([medication, doseLogs]) => {
      if (!medication) return;
      setMed(medication);

      // Auto-skip any past days (up to 14) that have no log entry
      const start = new Date(medication.startDate);
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      const autoSkips: DoseLog[] = [];
      for (let i = 0; i < 14; i++) {
        const d = new Date(); d.setDate(d.getDate() - 1 - i);
        if (d < start) break;
        const dateStr = d.toISOString().split('T')[0];
        if (!doseLogs.find(l => l.date === dateStr)) {
          const entry = await doseLogService.log({
            medicationId: id, patientId: user.id,
            date: dateStr, status: 'skipped',
            loggedAt: new Date().toISOString(),
          });
          autoSkips.push(entry);
        }
      }
      setLogs([...doseLogs, ...autoSkips].sort((a, b) => b.date.localeCompare(a.date)));
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id, user]);

  const handleLog = async (status: 'taken' | 'skipped') => {
    if (!user || !id) return;
    setLogging(true);
    try {
      const now = new Date();
      const entry = await doseLogService.log({
        medicationId: id,
        patientId: user.id,
        date: today,
        status,
        takenAt: status === 'taken' ? now.toTimeString().slice(0, 5) : undefined,
        loggedAt: now.toISOString(),
      });
      setLogs(prev => [entry, ...prev.filter(l => l.date !== today)]);
    } catch {
      Alert.alert('Error', 'Could not save dose log.');
    } finally {
      setLogging(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Medication" showBack onBack={() => router.back()} />
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      </SafeAreaView>
    );
  }

  if (!med) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Medication" showBack onBack={() => router.back()} />
        <View style={styles.center}><Text style={styles.emptyText}>Medication not found</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title={med.name} showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>

        <View style={styles.card}>
          {[
            { icon: 'medical-outline' as const, text: `Dosage: ${med.dosage}` },
            { icon: 'repeat-outline' as const, text: `Frequency: ${med.frequency}` },
            { icon: 'person-outline' as const, text: `Prescribed by: ${med.prescribedBy}` },
            { icon: 'calendar-outline' as const, text: `${med.startDate}${med.endDate ? ` to ${med.endDate}` : ' (ongoing)'}` },
          ].map((item, i) => (
            <View key={i} style={styles.detail}>
              <Ionicons name={item.icon} size={16} color={colors.textSecondary} />
              <Text style={styles.detailText}>{item.text}</Text>
            </View>
          ))}
          {med.instructions ? (
            <View style={styles.instructions}>
              <Text style={styles.instructionsLabel}>Instructions</Text>
              <Text style={styles.instructionsText}>{med.instructions}</Text>
            </View>
          ) : null}
        </View>

        {/* Today's dose */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Today's Dose</Text>
          {todayLog ? (
            <View style={styles.todayLogged}>
              <Ionicons
                name={todayLog.status === 'taken' ? 'checkmark-circle' : 'close-circle'}
                size={28}
                color={todayLog.status === 'taken' ? colors.success : colors.error}
              />
              <Text style={[styles.todayStatus, { color: todayLog.status === 'taken' ? colors.success : colors.error }]}>
                {todayLog.status === 'taken' ? `Taken at ${todayLog.takenAt}` : 'Skipped'}
              </Text>
            </View>
          ) : logging ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <View style={styles.doseButtons}>
              <TouchableOpacity style={[styles.doseBtn, styles.doseBtnTaken]} onPress={() => handleLog('taken')}>
                <Ionicons name="checkmark-circle-outline" size={20} color={colors.white} />
                <Text style={styles.doseBtnText}>Mark as Taken</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.doseBtn, styles.doseBtnSkipped]} onPress={() => handleLog('skipped')}>
                <Ionicons name="close-circle-outline" size={20} color={colors.error} />
                <Text style={[styles.doseBtnText, { color: colors.error }]}>Skip</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Log history */}
        {logs.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent Log</Text>
            {logs.slice(0, 14).map(log => (
              <View key={log.id} style={styles.logRow}>
                <Ionicons
                  name={log.status === 'taken' ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={log.status === 'taken' ? colors.success : colors.error}
                />
                <Text style={styles.logDate}>{log.date}</Text>
                <Text style={styles.logTime}>
                  {log.status === 'taken' && log.takenAt ? `at ${log.takenAt}` : 'Skipped'}
                </Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl, ...shadows.sm, marginBottom: spacing.lg },
  detail: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  detailText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },
  instructions: { marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider },
  instructionsLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.xs },
  instructionsText: { ...typography.body, color: colors.textPrimary },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  todayLogged: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  todayStatus: { ...typography.bodyMedium },
  doseButtons: { flexDirection: 'row', gap: spacing.md },
  doseBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: spacing.md, borderRadius: radii.md,
  },
  doseBtnTaken: { backgroundColor: colors.success },
  doseBtnSkipped: { backgroundColor: colors.error + '15', borderWidth: 1, borderColor: colors.error + '40' },
  doseBtnText: { ...typography.bodyMedium, color: colors.white },
  logRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, gap: spacing.sm },
  logDate: { ...typography.bodyMedium, color: colors.textPrimary },
  logTime: { ...typography.bodySm, color: colors.textSecondary },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
