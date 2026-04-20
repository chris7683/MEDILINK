import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { PrimaryButton } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

export default function PendingApprovalScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const isRejected = user?.status === 'rejected';

  const handleLogout = async () => {
    await logout();
    router.replace('/welcome');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor: isRejected ? colors.errorLight : colors.warningLight }]}>
          <Ionicons
            name={isRejected ? 'close-circle' : 'time'}
            size={48}
            color={isRejected ? colors.error : colors.warning}
          />
        </View>

        <Text style={styles.title}>
          {isRejected ? 'Registration declined' : 'Pending approval'}
        </Text>

        <Text style={styles.body}>
          {isRejected
            ? 'Your registration request was not approved. Please contact support if you believe this is a mistake.'
            : `Your registration for ${user?.centerName ?? 'your center'} has been submitted and is awaiting admin approval. You will be able to log in once your account is approved.`}
        </Text>

        {!isRejected && (
          <View style={styles.infoCard}>
            {[
              { icon: 'person-outline' as const, label: 'Name', value: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() },
              { icon: 'business-outline' as const, label: 'Center', value: user?.centerName ?? '—' },
              { icon: 'mail-outline' as const, label: 'Email', value: user?.email ?? '—' },
            ].map((item, i) => (
              <View key={i} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
                <Ionicons name={item.icon} size={16} color={colors.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <PrimaryButton
          title="Back to Welcome"
          onPress={handleLogout}
          style={{ backgroundColor: isRejected ? colors.error : colors.primary, marginTop: spacing.xl }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  content: { flex: 1, paddingHorizontal: spacing['3xl'], justifyContent: 'center', alignItems: 'center' },
  iconWrap: {
    width: 96, height: 96, borderRadius: 48,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl,
  },
  title: { ...typography.h1, color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.md },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: spacing.xl },
  infoCard: {
    width: '100%', backgroundColor: colors.surface, borderRadius: radii.lg,
    ...shadows.sm, overflow: 'hidden',
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: colors.divider },
  infoContent: { marginLeft: spacing.md, flex: 1 },
  infoLabel: { ...typography.caption, color: colors.textTertiary },
  infoValue: { ...typography.body, color: colors.textPrimary, marginTop: 2 },
});
