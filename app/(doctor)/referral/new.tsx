import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, PrimaryButton, TextField } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { referralService } from '@/src/services';

type ReferralType = 'lab' | 'radiology';
type Center = { id: string; name: string };

export default function NewReferralScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { patientId, patientName } = useLocalSearchParams<{ patientId: string; patientName: string }>();

  const [type, setType] = useState<ReferralType>('lab');
  const [labCenters, setLabCenters] = useState<Center[]>([]);
  const [radiologyCenters, setRadiologyCenters] = useState<Center[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<Center | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCenters, setLoadingCenters] = useState(true);

  useEffect(() => {
    Promise.all([
      getDocs(collection(db, 'lab_centers')),
      getDocs(collection(db, 'radiology_centers')),
    ]).then(([labSnap, radSnap]) => {
      setLabCenters(labSnap.docs.map(d => ({ id: d.id, name: (d.data() as any).name })));
      setRadiologyCenters(radSnap.docs.map(d => ({ id: d.id, name: (d.data() as any).name })));
    }).finally(() => setLoadingCenters(false));
  }, []);

  const centers = type === 'lab' ? labCenters : radiologyCenters;

  const handleSubmit = async () => {
    if (!selectedCenter) {
      Alert.alert('Error', 'Please select a center.');
      return;
    }
    setLoading(true);
    try {
      await referralService.create({
        patientId,
        patientName,
        doctorId: user!.id,
        doctorName: `Dr. ${user!.firstName} ${user!.lastName}`,
        clinicId: user!.clinicId ?? '',
        type,
        centerId: selectedCenter.id,
        centerName: selectedCenter.name,
        notes: notes.trim() || undefined,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
      Alert.alert(
        'Referral Sent',
        `Referral for ${patientName} has been sent to ${selectedCenter.name}.`,
        [{ text: 'Done', onPress: () => router.back() }],
      );
    } catch {
      Alert.alert('Error', 'Could not send referral. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Issue Referral" showBack onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Patient */}
          <View style={styles.card}>
            <Text style={styles.label}>Patient</Text>
            <View style={styles.patientRow}>
              <Ionicons name="person-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.patientName}>{patientName}</Text>
            </View>
          </View>

          {/* Type selector */}
          <View style={styles.card}>
            <Text style={styles.label}>Referral Type</Text>
            <View style={styles.typeRow}>
              {(['lab', 'radiology'] as ReferralType[]).map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeChip, type === t && styles.typeChipActive]}
                  onPress={() => { setType(t); setSelectedCenter(null); }}
                >
                  <Ionicons
                    name={t === 'lab' ? 'flask-outline' : 'scan-outline'}
                    size={16}
                    color={type === t ? colors.white : colors.textSecondary}
                  />
                  <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>
                    {t === 'lab' ? 'Lab Center' : 'Radiology Center'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Center selection */}
          <View style={styles.card}>
            <Text style={styles.label}>Select Center</Text>
            {loadingCenters ? (
              <ActivityIndicator color={colors.primary} />
            ) : centers.length === 0 ? (
              <Text style={{ ...typography.body, color: colors.textSecondary }}>No centers available.</Text>
            ) : null}
            {centers.map(c => (
              <TouchableOpacity
                key={c.id}
                style={[styles.centerRow, selectedCenter?.id === c.id && styles.centerRowActive]}
                onPress={() => setSelectedCenter(c)}
              >
                <Text style={[styles.centerName, selectedCenter?.id === c.id && styles.centerNameActive]}>
                  {c.name}
                </Text>
                {selectedCenter?.id === c.id && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Notes */}
          <View style={styles.card}>
            <Text style={styles.label}>Clinical Notes <Text style={styles.optional}>(optional)</Text></Text>
            <TextField
              label=""
              placeholder="Reason for referral, specific tests needed, urgency..."
              value={notes}
              onChangeText={setNotes}
            />
          </View>

          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.lg }} />
          ) : (
            <PrimaryButton title="Send Referral" onPress={handleSubmit} />
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm },
  label: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.md },
  patientRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  patientName: { ...typography.bodyMedium, color: colors.textPrimary },
  typeRow: { flexDirection: 'row', gap: spacing.sm },
  typeChip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: spacing.md, borderRadius: radii.md,
    backgroundColor: colors.gray100, borderWidth: 1.5, borderColor: 'transparent',
  },
  typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeChipText: { ...typography.bodySmMedium, color: colors.textSecondary },
  typeChipTextActive: { color: colors.white },
  centerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: spacing.md, paddingHorizontal: spacing.md,
    borderRadius: radii.md, borderWidth: 1.5, borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  centerRowActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  centerName: { ...typography.body, color: colors.textPrimary },
  centerNameActive: { color: colors.primary, fontWeight: '600' },
  optional: { ...typography.caption, color: colors.textTertiary, fontWeight: '400' },
});
