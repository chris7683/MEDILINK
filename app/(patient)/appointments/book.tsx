import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity,
  ActivityIndicator, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { PrimaryButton } from '@/src/components';
import { Doctor } from '@/src/utils/seedDoctors';
import { useAuth } from '@/src/context/AuthContext';
import { appointmentService } from '@/src/services';

const APPOINTMENT_TYPES = [
  'Routine Checkup', 'Follow-up', 'Consultation',
  'Urgent Visit', 'Lab Review', 'Prescription Renewal',
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function Calendar({
  selectedDate,
  onSelect,
}: {
  selectedDate: string;
  onSelect: (date: string) => void;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const pad = (n: number) => String(n).padStart(2, '0');
  const toKey = (y: number, m: number, d: number) =>
    `${y}-${pad(m + 1)}-${pad(d)}`;

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // pad to full rows
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View>
      {/* Month nav */}
      <View style={cal.header}>
        <TouchableOpacity onPress={prevMonth} style={cal.navBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={cal.monthLabel}>{MONTHS[viewMonth]} {viewYear}</Text>
        <TouchableOpacity onPress={nextMonth} style={cal.navBtn}>
          <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Day labels */}
      <View style={cal.row}>
        {DAYS.map(d => (
          <Text key={d} style={cal.dayLabel}>{d}</Text>
        ))}
      </View>

      {/* Date grid */}
      {Array.from({ length: cells.length / 7 }, (_, row) => (
        <View key={row} style={cal.row}>
          {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
            if (!day) return <View key={col} style={cal.cell} />;
            const key = toKey(viewYear, viewMonth, day);
            const date = new Date(viewYear, viewMonth, day);
            const isPast = date < today;
            const isSelected = key === selectedDate;
            const isToday = key === toKey(today.getFullYear(), today.getMonth(), today.getDate());
            return (
              <TouchableOpacity
                key={col}
                style={[cal.cell, isSelected && cal.cellSelected, isToday && !isSelected && cal.cellToday]}
                onPress={() => !isPast && onSelect(key)}
                disabled={isPast}
              >
                <Text style={[
                  cal.dayNum,
                  isPast && cal.dayPast,
                  isSelected && cal.dayNumSelected,
                  isToday && !isSelected && cal.dayNumToday,
                ]}>
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export default function BookAppointmentScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!doctorId) return;
    getDoc(doc(db, 'doctors', doctorId)).then(snap => {
      if (snap.exists()) setDoctor({ id: snap.id, ...(snap.data() as Omit<Doctor, 'id'>) });
    });
  }, [doctorId]);

  const handleBook = async () => {
    if (!doctor) { Alert.alert('Error', 'Doctor not found.'); return; }
    if (!selectedDate) { Alert.alert('Required', 'Please select a date.'); return; }
    if (!selectedTime) { Alert.alert('Required', 'Please select a time slot.'); return; }
    if (!selectedType) { Alert.alert('Required', 'Please select an appointment type.'); return; }

    setLoading(true);
    try {
      await appointmentService.create({
        patientId: user!.id,
        patientName: `${user!.firstName} ${user!.lastName}`,
        doctorId: doctor.userId ?? doctor.id,
        doctorName: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        clinicId: user!.clinicId ?? '',
        date: selectedDate,
        time: selectedTime,
        duration: 30,
        type: selectedType,
        status: 'upcoming',
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      Alert.alert(
        'Appointment Requested',
        `Your appointment with Dr. ${doctor.firstName} ${doctor.lastName} on ${selectedDate} at ${selectedTime} has been submitted.`,
        [{ text: 'Done', onPress: () => router.replace('/(patient)/appointments') }],
      );
    } catch (e: any) {
      console.error('Appointment create error:', e);
      Alert.alert('Error', e?.message ?? 'Could not save your appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Book Appointment</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Doctor card */}
        {doctor ? (
          <View style={styles.doctorCard}>
            <View style={styles.doctorAvatar}>
              <Text style={styles.doctorAvatarText}>{doctor.firstName[0]}{doctor.lastName[0]}</Text>
            </View>
            <View style={styles.doctorInfo}>
              <Text style={styles.doctorName}>Dr. {doctor.firstName} {doctor.lastName}</Text>
              <Text style={styles.doctorSpec}>{doctor.specialization}</Text>
              <View style={styles.metaRow}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={styles.rating}>{doctor.rating.toFixed(1)}</Text>
                <Text style={styles.dot}>·</Text>
                <Text style={styles.exp}>{doctor.experience} yrs exp.</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.changeBtn} onPress={() => router.back()}>
              <Text style={styles.changeBtnText}>Change</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.centered}>
            <ActivityIndicator color={colors.primary} />
          </View>
        )}

        {/* Calendar */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <Calendar selectedDate={selectedDate} onSelect={date => { setSelectedDate(date); setSelectedTime(''); }} />
        </View>

        {/* Time slots */}
        {selectedDate ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Select Time</Text>
            <View style={styles.slotGrid}>
              {TIME_SLOTS.map(slot => (
                <TouchableOpacity
                  key={slot}
                  style={[styles.slot, selectedTime === slot && styles.slotActive]}
                  onPress={() => setSelectedTime(slot)}
                >
                  <Text style={[styles.slotText, selectedTime === slot && styles.slotTextActive]}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {/* Appointment type */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Appointment Type *</Text>
          <View style={styles.typeGrid}>
            {APPOINTMENT_TYPES.map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.typeChip, selectedType === type && styles.typeChipActive]}
                onPress={() => setSelectedType(type)}
              >
                <Text style={[styles.typeChipText, selectedType === type && styles.typeChipTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notes <Text style={styles.optional}>(optional)</Text></Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Any symptoms, concerns, or requests for the doctor..."
            placeholderTextColor={colors.textTertiary}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.lg }} />
        ) : (
          <PrimaryButton title="Request Appointment" onPress={handleBook} />
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const cal = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  navBtn: { padding: spacing.sm },
  monthLabel: { ...typography.bodyMedium, color: colors.textPrimary },
  row: { flexDirection: 'row' },
  dayLabel: {
    flex: 1, textAlign: 'center', ...typography.caption,
    color: colors.textTertiary, paddingBottom: spacing.sm, fontWeight: '600',
  },
  cell: {
    flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center',
    margin: 2, borderRadius: radii.md,
  },
  cellSelected: { backgroundColor: colors.primary },
  cellToday: { borderWidth: 1.5, borderColor: colors.primary },
  dayNum: { ...typography.bodySm, color: colors.textPrimary },
  dayPast: { color: colors.textTertiary },
  dayNumSelected: { color: colors.white, fontWeight: '700' },
  dayNumToday: { color: colors.primary, fontWeight: '700' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { padding: spacing.sm },
  title: { ...typography.h2, color: colors.textPrimary },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  centered: { alignItems: 'center', padding: spacing.xl },
  doctorCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm,
    borderLeftWidth: 3, borderLeftColor: colors.primary,
  },
  doctorAvatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  doctorAvatarText: { ...typography.bodyMedium, color: colors.white },
  doctorInfo: { flex: 1, gap: 2 },
  doctorName: { ...typography.bodyMedium, color: colors.textPrimary },
  doctorSpec: { ...typography.bodySm, color: colors.primary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  dot: { ...typography.caption, color: colors.textTertiary },
  exp: { ...typography.caption, color: colors.textTertiary },
  changeBtn: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.md, borderWidth: 1, borderColor: colors.primary,
  },
  changeBtnText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm, gap: spacing.sm,
  },
  sectionTitle: { ...typography.bodyMedium, color: colors.textPrimary, marginBottom: spacing.xs },
  optional: { ...typography.caption, color: colors.textTertiary, fontWeight: '400' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.md, backgroundColor: colors.gray100,
    borderWidth: 1.5, borderColor: 'transparent', minWidth: 72, alignItems: 'center',
  },
  slotActive: { backgroundColor: colors.primary + '12', borderColor: colors.primary },
  slotText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '500' },
  slotTextActive: { color: colors.primary, fontWeight: '700' },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  typeChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.gray100,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  typeChipActive: { backgroundColor: colors.primary + '12', borderColor: colors.primary },
  typeChipText: { ...typography.bodySm, color: colors.textSecondary },
  typeChipTextActive: { color: colors.primary, fontWeight: '600' },
  notesInput: {
    ...typography.body, color: colors.textPrimary,
    borderWidth: 1, borderColor: colors.border, borderRadius: radii.md,
    padding: spacing.md, minHeight: 80, textAlignVertical: 'top',
  },
});
