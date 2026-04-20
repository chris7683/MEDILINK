import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { PrimaryButton, SecondaryButton } from '@/src/components';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <View style={styles.logo}>
            <FontAwesome5 name="heartbeat" size={32} color={colors.white} />
          </View>
          <Text style={styles.appName}>MediLink</Text>
          <Text style={styles.tagline}>Your health, connected.</Text>
        </View>

        <View style={styles.features}>
          {[
            { icon: '🏥', text: 'Connecting clinics, labs & radiology centers' },
            { icon: '👤', text: 'Seamless patient care, end to end' },
            { icon: '🔒', text: 'Secure, role-based access for every team' },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Log In" onPress={() => router.push('/login')} />
        <SecondaryButton
          title="Sign Up"
          onPress={() => router.push('/sign-up')}
          style={{ marginTop: spacing.md }}
        />
        <TouchableOpacity style={styles.doctorLink} onPress={() => router.push('/center-sign-up')}>
          <Text style={styles.doctorLinkText}>Clinic / Lab / Radiology? Register your center →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing['3xl'] },
  logoWrap: { alignItems: 'center', marginBottom: spacing['5xl'] },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  appName: { ...typography.h1, color: colors.textPrimary },
  tagline: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  features: { gap: spacing.xl },
  featureRow: { flexDirection: 'row', alignItems: 'center' },
  featureIcon: { fontSize: 24, marginRight: spacing.lg },
  featureText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  actions: { paddingHorizontal: spacing['3xl'], paddingBottom: spacing['3xl'] },
  doctorLink: { alignItems: 'center', marginTop: spacing.xl },
  doctorLinkText: { ...typography.bodySm, color: colors.textSecondary },
});
