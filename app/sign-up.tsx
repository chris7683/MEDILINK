import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/src/theme';
import { PrimaryButton, TextField } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp, isLoading } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignUp = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }
    try {
      await signUp(email.trim().toLowerCase(), password, firstName.trim(), lastName.trim());
      router.replace('/complete-profile');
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

        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Sign up to get started with MediLink.</Text>

        <TextField
          label="First Name"
          placeholder="Jane"
          leftIcon="person-outline"
          value={firstName}
          onChangeText={setFirstName}
          autoCapitalize="words"
          textContentType="givenName"
        />
        <TextField
          label="Last Name"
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

        <PrimaryButton title="Sign Up" onPress={handleSignUp} loading={isLoading} style={{ marginTop: spacing.md }} />

        <TouchableOpacity style={styles.loginLink} onPress={() => router.replace('/login')}>
          <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.loginLinkBold}>Log in</Text></Text>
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
  loginLink: { alignItems: 'center', marginTop: spacing.xl },
  loginLinkText: { ...typography.body, color: colors.textSecondary },
  loginLinkBold: { color: colors.primary, fontWeight: '600' },
});
