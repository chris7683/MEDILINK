import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { PrimaryButton, TextField } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

const GENDERS = ['Male', 'Female', 'Other'] as const;
type Gender = typeof GENDERS[number];

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
type BloodType = typeof BLOOD_TYPES[number];

function ChipGroup<T extends string>({
  label, options, selected, onSelect,
}: {
  label: string;
  options: readonly T[];
  selected: T | null;
  onSelect: (v: T) => void;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map(opt => (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, selected === opt && styles.chipActive]}
            onPress={() => onSelect(opt)}
          >
            <Text style={[styles.chipText, selected === opt && styles.chipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default function CompleteProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [bloodType, setBloodType] = useState<BloodType | null>(null);
  const [allergiesText, setAllergiesText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!phone.trim()) {
      Alert.alert('Required', 'Please enter your phone number.');
      return;
    }
    if (!dateOfBirth.trim()) {
      Alert.alert('Required', 'Please enter your date of birth (YYYY-MM-DD).');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth.trim())) {
      Alert.alert('Invalid format', 'Date of birth must be in YYYY-MM-DD format.\nExample: 1995-06-15');
      return;
    }
    if (!gender) {
      Alert.alert('Required', 'Please select your gender.');
      return;
    }
    if (!user) return;

    setLoading(true);
    try {
      const allergies = allergiesText
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const patientUpdate: Record<string, unknown> = {
        phone: phone.trim(),
        dateOfBirth: dateOfBirth.trim(),
        gender: gender.toLowerCase(),
        allergies,
        conditions: [],
        adherenceRate: 0,
      };
      if (bloodType) patientUpdate.bloodType = bloodType;

      await setDoc(doc(db, 'patients', user.id), patientUpdate, { merge: true });
      await updateDoc(doc(db, 'users', user.id), {
        phone: phone.trim(),
        profileComplete: true,
      });

      updateUser({ phone: phone.trim(), profileComplete: true });
      router.replace('/(patient)/home');
    } catch (e: any) {
      console.error('complete-profile save error:', e);
      Alert.alert('Error', e?.message ?? 'Could not save your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={styles.heroRow}>
            <View style={styles.stepDot} />
            <View style={styles.stepDot} />
            <View style={[styles.stepDot, styles.stepDotActive]} />
          </View>

          <Text style={styles.title}>Complete your profile</Text>
          <Text style={styles.subtitle}>
            This helps your doctor give you better care. All fields marked * are required.
          </Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Contact</Text>

            <TextField
              label="Phone Number *"
              placeholder="01012345678"
              leftIcon="call-outline"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Details</Text>

            <TextField
              label="Date of Birth * (YYYY-MM-DD)"
              placeholder="1995-06-15"
              leftIcon="calendar-outline"
              value={dateOfBirth}
              onChangeText={setDateOfBirth}
              keyboardType="numbers-and-punctuation"
            />

            <ChipGroup
              label="Gender *"
              options={GENDERS}
              selected={gender}
              onSelect={setGender}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Medical Info <Text style={styles.optional}>(optional)</Text></Text>

            <ChipGroup
              label="Blood Type"
              options={BLOOD_TYPES}
              selected={bloodType}
              onSelect={setBloodType}
            />

            <View style={styles.fieldGroup}>
              <TextField
                label="Known Allergies"
                placeholder="e.g. Penicillin, Aspirin (comma separated)"
                leftIcon="alert-circle-outline"
                value={allergiesText}
                onChangeText={setAllergiesText}
                autoCapitalize="words"
              />
              <Text style={styles.hint}>Leave empty if none.</Text>
            </View>
          </View>

          <PrimaryButton title="Save & Continue" onPress={handleSave} loading={loading} />

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.lg },
  heroRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, paddingTop: spacing.md },
  stepDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.gray200,
  },
  stepDotActive: { backgroundColor: colors.primary, width: 24 },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
  card: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm, gap: spacing.sm,
  },
  sectionTitle: { ...typography.bodyMedium, color: colors.textPrimary, marginBottom: spacing.xs },
  optional: { ...typography.caption, color: colors.textTertiary, fontWeight: '400' },
  fieldGroup: { gap: spacing.xs },
  fieldLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.gray100,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  chipActive: { backgroundColor: colors.primary + '12', borderColor: colors.primary },
  chipText: { ...typography.bodySm, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '600' },
  hint: { ...typography.caption, color: colors.textTertiary },
});
