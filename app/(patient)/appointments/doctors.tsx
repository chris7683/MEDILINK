import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { Doctor, seedDoctorsIfEmpty } from '@/src/utils/seedDoctors';

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={styles.stars}>
      <Ionicons name="star" size={12} color="#F59E0B" />
      <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
    </View>
  );
}

function DoctorCard({ doctor, onBook }: { doctor: Doctor; onBook: () => void }) {
  const initials = `${doctor.firstName[0]}${doctor.lastName[0]}`.toUpperCase();
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.doctorName}>Dr. {doctor.firstName} {doctor.lastName}</Text>
          <Text style={styles.specialization}>{doctor.specialization}</Text>
          <View style={styles.metaRow}>
            <StarRating rating={doctor.rating} />
            <Text style={styles.dot}>·</Text>
            <Text style={styles.experience}>{doctor.experience} yrs exp.</Text>
          </View>
        </View>
      </View>
      <Text style={styles.about} numberOfLines={2}>{doctor.about}</Text>
      <TouchableOpacity style={styles.bookBtn} onPress={onBook}>
        <Ionicons name="calendar-outline" size={14} color={colors.white} style={{ marginRight: 6 }} />
        <Text style={styles.bookBtnText}>Book Appointment</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function DoctorsScreen() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpec, setSelectedSpec] = useState<string>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      try {
        await seedDoctorsIfEmpty();
        const snap = await getDocs(collection(db, 'doctors'));
        const data: Doctor[] = snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Doctor, 'id'>) }));
        setDoctors(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const specializations = ['All', ...Array.from(new Set(doctors.map(d => d.specialization).filter(Boolean))).sort()];

  const filtered = doctors.filter(d => {
    const matchSpec = selectedSpec === 'All' || d.specialization === selectedSpec;
    const matchSearch = search.trim() === '' ||
      `${d.firstName} ${d.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase());
    return matchSpec && matchSearch;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Find a Doctor</Text>
        <View style={{ width: 38 }} />
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or specialization..."
          placeholderTextColor={colors.textTertiary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {!loading && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {specializations.map((spec, i) => (
            <TouchableOpacity
              key={`spec-${i}-${spec}`}
              style={[styles.filterChip, selectedSpec === spec && styles.filterChipActive]}
              onPress={() => setSelectedSpec(spec)}
            >
              <Text style={[styles.filterText, selectedSpec === spec && styles.filterTextActive]}>
                {spec}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <>
          <View style={styles.resultsRow}>
            <Text style={styles.resultsText}>
              {filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {filtered.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="person-outline" size={48} color={colors.gray400} />
                <Text style={styles.emptyText}>No doctors found</Text>
                <Text style={styles.emptySubText}>Try a different specialization or search term</Text>
              </View>
            ) : (
              filtered.map(doctor => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onBook={() => router.push(`/(patient)/appointments/book?doctorId=${doctor.id}`)}
                />
              ))
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { padding: spacing.sm },
  title: { ...typography.h2, color: colors.textPrimary },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    margin: spacing.lg, paddingHorizontal: spacing.md,
    backgroundColor: colors.white, borderRadius: radii.lg,
    borderWidth: 1, borderColor: colors.border, ...shadows.sm,
  },
  searchIcon: { marginRight: spacing.sm },
  searchInput: {
    flex: 1, ...typography.body, color: colors.textPrimary,
    paddingVertical: spacing.md,
  },
  filterRow: {
    paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.white,
    borderWidth: 1.5, borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { ...typography.caption, color: colors.textSecondary, fontWeight: '500' },
  filterTextActive: { color: colors.white, fontWeight: '600' },
  resultsRow: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  resultsText: { ...typography.caption, color: colors.textTertiary },
  list: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm, gap: spacing.md,
  },
  cardTop: { flexDirection: 'row', gap: spacing.md },
  avatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...typography.h3, color: colors.white },
  cardInfo: { flex: 1, justifyContent: 'center', gap: 3 },
  doctorName: { ...typography.bodyMedium, color: colors.textPrimary },
  specialization: { ...typography.bodySm, color: colors.primary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stars: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  dot: { ...typography.caption, color: colors.textTertiary },
  experience: { ...typography.caption, color: colors.textTertiary },
  about: { ...typography.body, color: colors.textSecondary, lineHeight: 20 },
  bookBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primary, borderRadius: radii.md,
    paddingVertical: spacing.md,
  },
  bookBtnText: { ...typography.bodyMedium, color: colors.white },
  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.sm },
  emptyText: { ...typography.bodyMedium, color: colors.textSecondary },
  emptySubText: { ...typography.bodySm, color: colors.textTertiary },
});
