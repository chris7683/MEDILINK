import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/src/theme';
import { PrimaryButton, TextField } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter your email and password');
      return;
    }
    try {
      await login(email.trim().toLowerCase(), password);
      router.replace('/auth-loading');
    } catch (e: any) {
      Alert.alert('Login Failed', e.message ?? 'Invalid credentials');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to your account</Text>
          </View>

          <View style={styles.form}>
            <TextField
              label="Email"
              placeholder="you@example.com"
              leftIcon="mail-outline"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextField
              label="Password"
              placeholder="Enter your password"
              leftIcon="lock-closed-outline"
              isPassword
              textContentType="password"
              autoComplete="current-password"
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity onPress={() => router.push('/forgot-password')}>
              <Text style={styles.forgot}>Forgot password?</Text>
            </TouchableOpacity>

            <PrimaryButton
              title="Log In"
              onPress={handleLogin}
              loading={isLoading}
              style={{ marginTop: spacing.xl }}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>First time here? </Text>
            <TouchableOpacity onPress={() => router.push('/activate-account')}>
              <Text style={styles.footerLink}>Activate your account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingHorizontal: spacing['3xl'] },
  backBtn: { paddingVertical: spacing.lg },
  backText: { ...typography.bodyMedium, color: colors.primary },
  header: { marginTop: spacing.xl, marginBottom: spacing['3xl'] },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  form: {},
  forgot: { ...typography.bodySm, color: colors.primary, textAlign: 'right' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing['3xl'], paddingBottom: spacing.xl },
  footerText: { ...typography.bodySm, color: colors.textSecondary },
  footerLink: { ...typography.bodySmMedium, color: colors.primary },
});
