import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/src/theme';
import { AppHeader, TextField, PrimaryButton } from '@/src/components';

export default function NewAppointmentScreen() {
  const router = useRouter();
  const [patientName, setPatientName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState('');

  const handleCreate = () => {
    if (!patientName || !date || !time || !type) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    Alert.alert('Success', 'Appointment created (mock)', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="New Appointment" showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <TextField label="Patient Name" placeholder="Enter patient name" value={patientName} onChangeText={setPatientName} />
        <TextField label="Date" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} />
        <TextField label="Time" placeholder="HH:MM" value={time} onChangeText={setTime} />
        <TextField label="Type" placeholder="e.g. Checkup, Filling" value={type} onChangeText={setType} />
        <PrimaryButton title="Create Appointment" onPress={handleCreate} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
});
