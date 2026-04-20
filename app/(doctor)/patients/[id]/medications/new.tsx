import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, PrimaryButton, TextField } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { medicationService, appointmentService } from '@/src/services';

const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Every 8 hours', 'Every 12 hours', 'As needed'];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function DatePicker({ label, selected, onSelect, optional }: {
  label: string;
  selected: string;
  onSelect: (date: string) => void;
  optional?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const pad = (n: number) => String(n).padStart(2, '0');
  const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  return (
    <View style={dp.wrapper}>
      <Text style={dp.label}>{label}{optional ? <Text style={dp.optional}> (optional)</Text> : ' *'}</Text>
      <TouchableOpacity style={[dp.trigger, open && dp.triggerOpen]} onPress={() => setOpen(o => !o)}>
        <Ionicons name="calendar-outline" size={16} color={selected ? colors.primary : colors.textTertiary} />
        <Text style={[dp.triggerText, selected && dp.triggerTextSelected]}>
          {selected || 'Select date'}
        </Text>
        {selected && optional ? (
          <TouchableOpacity onPress={() => { onSelect(''); setOpen(false); }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close-circle" size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        ) : (
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textTertiary} />
        )}
      </TouchableOpacity>

      {open && (
        <View style={dp.cal}>
          {/* Month nav */}
          <View style={dp.calHeader}>
            <TouchableOpacity onPress={prevMonth} style={dp.navBtn}>
              <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={dp.monthLabel}>{MONTHS[viewMonth]} {viewYear}</Text>
            <TouchableOpacity onPress={nextMonth} style={dp.navBtn}>
              <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Day labels */}
          <View style={dp.row}>
            {DAYS.map(d => <Text key={d} style={dp.dayLabel}>{d}</Text>)}
          </View>

          {/* Date grid */}
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <View key={row} style={dp.row}>
              {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
                if (!day) return <View key={col} style={dp.cell} />;
                const key = toKey(viewYear, viewMonth, day);
                const isSelected = key === selected;
                const isToday = key === toKey(today.getFullYear(), today.getMonth(), today.getDate());
                return (
                  <TouchableOpacity
                    key={col}
                    style={[dp.cell, isSelected && dp.cellSelected, isToday && !isSelected && dp.cellToday]}
                    onPress={() => { onSelect(key); setOpen(false); }}
                  >
                    <Text style={[dp.dayNum, isSelected && dp.dayNumSelected, isToday && !isSelected && dp.dayNumToday]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function NewMedicationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { id: patientId, patientName } = useLocalSearchParams<{ id: string; patientName: string }>();

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !dosage.trim() || !frequency || !startDate) {
      Alert.alert('Error', 'Please fill in medication name, dosage, frequency, and start date.');
      return;
    }
    setLoading(true);
    try {
      await medicationService.create({
        patientId,
        name: name.trim(),
        dosage: dosage.trim(),
        frequency,
        startDate,
        endDate: endDate || undefined,
        prescribedBy: `Dr. ${user!.firstName} ${user!.lastName}`,
        instructions: instructions.trim() || undefined,
        adherenceRate: 0,
      });

      // Mark the most recent upcoming appointment for this patient with this doctor as completed
      const doctorIds = [...new Set([user!.id, user!.linkedDoctorId?.trim()].filter(Boolean) as string[])];
      const allApts = await appointmentService.getByPatient(patientId);
      const upcoming = allApts
        .filter(a => a.status === 'upcoming' && doctorIds.includes(a.doctorId))
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
      if (upcoming.length > 0) {
        await appointmentService.update(upcoming[0].id, { status: 'completed' });
      }

      Alert.alert(
        'Prescription Saved',
        `${name} has been added to ${patientName ?? 'the patient'}'s medications.`,
        [{ text: 'Done', onPress: () => router.back() }],
      );
    } catch (e: any) {
      console.error('Prescription save error:', e);
      Alert.alert('Error', e?.message ?? 'Could not save prescription. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="New Prescription" showBack onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {patientName ? (
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Patient</Text>
              <Text style={styles.patientName}>{patientName}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Medication</Text>
            <TextField label="Medication Name *" placeholder="e.g. Amoxicillin" value={name} onChangeText={setName} />
            <TextField label="Dosage *" placeholder="e.g. 500mg" value={dosage} onChangeText={setDosage} />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Frequency *</Text>
            <View style={styles.freqGrid}>
              {FREQUENCIES.map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.freqChip, frequency === f && styles.freqChipActive]}
                  onPress={() => setFrequency(f)}
                >
                  <Text style={[styles.freqText, frequency === f && styles.freqTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Duration</Text>
            <DatePicker label="Start Date" selected={startDate} onSelect={setStartDate} />
            <View style={{ height: spacing.sm }} />
            <DatePicker label="End Date" selected={endDate} onSelect={setEndDate} optional />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>
              Instructions <Text style={styles.optional}>(optional)</Text>
            </Text>
            <TextField
              label=""
              placeholder="e.g. Take after meals, avoid alcohol..."
              value={instructions}
              onChangeText={setInstructions}
            />
          </View>

          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.lg }} />
          ) : (
            <PrimaryButton title="Save Prescription" onPress={handleSave} />
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const dp = StyleSheet.create({
  wrapper: { gap: 4 },
  label: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  optional: { fontWeight: '400', color: colors.textTertiary },
  trigger: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radii.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  triggerOpen: { borderColor: colors.primary },
  triggerText: { flex: 1, ...typography.body, color: colors.textTertiary },
  triggerTextSelected: { color: colors.textPrimary },
  cal: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radii.md,
    padding: spacing.sm, backgroundColor: colors.white, marginTop: spacing.xs,
  },
  calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  navBtn: { padding: spacing.sm },
  monthLabel: { ...typography.bodyMedium, color: colors.textPrimary },
  row: { flexDirection: 'row' },
  dayLabel: { flex: 1, textAlign: 'center', ...typography.caption, color: colors.textTertiary, paddingBottom: 4, fontWeight: '600' },
  cell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', margin: 1, borderRadius: radii.sm },
  cellSelected: { backgroundColor: colors.primary },
  cellToday: { borderWidth: 1.5, borderColor: colors.primary },
  dayNum: { ...typography.bodySm, color: colors.textPrimary },
  dayNumSelected: { color: colors.white, fontWeight: '700' },
  dayNumToday: { color: colors.primary, fontWeight: '700' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm },
  sectionLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.sm },
  patientName: { ...typography.bodyMedium, color: colors.textPrimary },
  freqGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  freqChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.gray100,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  freqChipActive: { backgroundColor: colors.primary + '12', borderColor: colors.primary },
  freqText: { ...typography.bodySm, color: colors.textSecondary },
  freqTextActive: { color: colors.primary, fontWeight: '600' },
  optional: { fontWeight: '400', color: colors.textTertiary },
});
