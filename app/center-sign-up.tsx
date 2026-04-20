import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { PrimaryButton, TextField } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

type CenterType = 'clinic' | 'lab' | 'radiology';

const CENTER_OPTIONS: { type: CenterType; label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }[] = [
  { type: 'clinic', label: 'Clinic', icon: 'business-outline', color: colors.primary, bg: colors.primaryLight },
  { type: 'lab', label: 'Lab Center', icon: 'flask-outline', color: colors.secondary, bg: colors.secondaryLight },
  { type: 'radiology', label: 'Radiology Center', icon: 'scan-outline', color: colors.success, bg: colors.successLight },
];

export default function CenterSignUpScreen() {
  const router = useRouter();
  const { signUpCenter, isLoading } = useAuth();

  const [centerType, setCenterType] = useState<CenterType | null>(null);
  const [centerName, setCenterName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async () => {
    if (!centerType) { Alert.alert('Error', 'Please select your center type'); return; }
    if (!centerName.trim()) { Alert.alert('Error', 'Please enter the center name'); return; }
    if (!firstName.trim() || !lastName.trim()) { Alert.alert('Error', 'Please enter your full name'); return; }
    if (!email.trim()) { Alert.alert('Error', 'Please enter your email'); return; }
    if (password.length < 8) { Alert.alert('Error', 'Password must be at least 8 characters'); return; }
    if (password !== confirmPassword) { Alert.alert('Error', 'Passwords do not match'); return; }

    try {
      await signUpCenter({
        email: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        centerName: centerName.trim(),
        centerType,
      });
      router.replace('/pending-approval');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Register your center</Text>
        <Text style={styles.subtitle}>Your account will be reviewed by an admin before you can log in.</Text>

        <Text style={styles.sectionLabel}>Center type</Text>
        <View style={styles.typeRow}>
          {CENTER_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.type}
              style={[
                styles.typeCard,
                centerType === opt.type && { borderColor: opt.color, borderWidth: 2 },
              ]}
              onPress={() => setCenterType(opt.type)}
              activeOpacity={0.7}
            >
              <View style={[styles.typeIcon, { backgroundColor: opt.bg }]}>
                <Ionicons name={opt.icon} size={22} color={opt.color} />
              </View>
              <Text style={[styles.typeLabel, centerType === opt.type && { color: opt.color }]}>
                {opt.label}
              </Text>
              {centerType === opt.type && (
                <Ionicons name="checkmark-circle" size={16} color={opt.color} style={styles.typeCheck} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <TextField
          label="Center / Clinic Name"
          placeholder="e.g. Al-Borg Laboratories"
          leftIcon="business-outline"
          value={centerName}
          onChangeText={setCenterName}
          autoCapitalize="words"
        />
        <TextField
          label="Your First Name"
          placeholder="Jane"
          leftIcon="person-outline"
          value={firstName}
          onChangeText={setFirstName}
          autoCapitalize="words"
          textContentType="givenName"
        />
        <TextField
          label="Your Last Name"
          placeholder="Doe"
          leftIcon="person-outline"
          value={lastName}
          onChangeText={setLastName}
          autoCapitalize="words"
          textContentType="familyName"
        />
        <TextField
          label="Email"
          placeholder="you@example.com"
          leftIcon="mail-outline"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <TextField
          label="Password"
          placeholder="Minimum 8 characters"
          leftIcon="lock-closed-outline"
          isPassword
          textContentType="newPassword"
          autoComplete="new-password"
          value={password}
          onChangeText={setPassword}
        />
        <TextField
          label="Confirm Password"
          placeholder="Re-enter your password"
          leftIcon="lock-closed-outline"
          isPassword
          textContentType="newPassword"
          autoComplete="new-password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <PrimaryButton
          title="Submit Registration"
          onPress={handleSubmit}
          loading={isLoading}
          style={{ marginTop: spacing.md }}
        />

        <TouchableOpacity style={styles.loginLink} onPress={() => router.replace('/login')}>
          <Text style={styles.loginLinkText}>Already approved? <Text style={styles.loginLinkBold}>Log in</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  scroll: { paddingHorizontal: spacing['3xl'], paddingBottom: spacing['5xl'] },
  backBtn: { paddingVertical: spacing.lg },
  backText: { ...typography.bodyMedium, color: colors.primary },
  title: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.sm, marginTop: spacing['3xl'] },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing['3xl'] },
  sectionLabel: { ...typography.bodyMedium, color: colors.textPrimary, marginBottom: spacing.md },
  typeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  typeCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.md,
    alignItems: 'center', ...shadows.sm, borderWidth: 1, borderColor: colors.border,
  },
  typeIcon: { width: 44, height: 44, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  typeLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', fontWeight: '600' },
  typeCheck: { position: 'absolute', top: 6, right: 6 },
  loginLink: { alignItems: 'center', marginTop: spacing.xl },
  loginLinkText: { ...typography.body, color: colors.textSecondary },
  loginLinkBold: { color: colors.primary, fontWeight: '600' },
});
