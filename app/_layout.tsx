import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/src/context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="activate-account" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="center-sign-up" />
        <Stack.Screen name="pending-approval" />
<Stack.Screen name="complete-profile" />
        <Stack.Screen name="auth-loading" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="(doctor)" />
        <Stack.Screen name="(patient)" />
        <Stack.Screen name="(lab)" />
        <Stack.Screen name="(radiology)" />
      </Stack>
    </AuthProvider>
  );
}
