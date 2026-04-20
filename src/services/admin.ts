import { collection, getDocs, doc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { POSTER_MODE } from '@/src/config/posterMode';
import {
  MOCK_PENDING_REGS_STATE,
  MOCK_ACTIVE_CLINICS,
  MOCK_ACTIVE_LABS,
  MOCK_ACTIVE_RADIOLOGY,
} from '@/src/mocks/posterData';

export interface PendingRegistration {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  centerType: 'clinic' | 'lab' | 'radiology';
  centerName: string;
  registeredAt: any;
}

export interface ClinicRecord {
  id: string;
  centerName: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface DoctorRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  specialization?: string;
  role: string;
}

export const adminService = {
  async getPendingRegistrations(): Promise<PendingRegistration[]> {
    if (POSTER_MODE) return [...MOCK_PENDING_REGS_STATE];
    const snap = await getDocs(collection(db, 'pending_registrations'));
    return snap.docs.map(d => d.data() as PendingRegistration);
  },

  async approveRegistration(uid: string): Promise<void> {
    if (POSTER_MODE) {
      const idx = MOCK_PENDING_REGS_STATE.findIndex(r => r.uid === uid);
      if (idx >= 0) MOCK_PENDING_REGS_STATE.splice(idx, 1);
      return;
    }
    await updateDoc(doc(db, 'users', uid), { status: 'active' });
    await deleteDoc(doc(db, 'pending_registrations', uid));
  },

  async rejectRegistration(uid: string): Promise<void> {
    if (POSTER_MODE) {
      const idx = MOCK_PENDING_REGS_STATE.findIndex(r => r.uid === uid);
      if (idx >= 0) MOCK_PENDING_REGS_STATE.splice(idx, 1);
      return;
    }
    await updateDoc(doc(db, 'users', uid), { status: 'rejected' });
    await deleteDoc(doc(db, 'pending_registrations', uid));
  },

  async getClinics(): Promise<ClinicRecord[]> {
    if (POSTER_MODE) return MOCK_ACTIVE_CLINICS;
    const snap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'doctor_admin'), where('status', '==', 'active')),
    );
    return snap.docs.map(d => d.data() as ClinicRecord);
  },

  async getClinic(id: string): Promise<ClinicRecord | null> {
    if (POSTER_MODE) return MOCK_ACTIVE_CLINICS.find(c => c.id === id) ?? null;
    const snap = await getDoc(doc(db, 'users', id));
    return snap.exists() ? (snap.data() as ClinicRecord) : null;
  },

  async getClinicDoctors(_clinicId: string): Promise<DoctorRecord[]> {
    if (POSTER_MODE) return [];
    const snap = await getDocs(
      query(collection(db, 'users'), where('clinicId', '==', _clinicId)),
    );
    return snap.docs.map(d => d.data() as DoctorRecord);
  },

  async getLabCenters(): Promise<ClinicRecord[]> {
    if (POSTER_MODE) return MOCK_ACTIVE_LABS;
    const snap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'lab_staff'), where('status', '==', 'active')),
    );
    return snap.docs.map(d => d.data() as ClinicRecord);
  },

  async getLabCenter(id: string): Promise<ClinicRecord | null> {
    if (POSTER_MODE) return MOCK_ACTIVE_LABS.find(c => c.id === id) ?? null;
    const snap = await getDoc(doc(db, 'users', id));
    return snap.exists() ? (snap.data() as ClinicRecord) : null;
  },

  async getRadiologyCenters(): Promise<ClinicRecord[]> {
    if (POSTER_MODE) return MOCK_ACTIVE_RADIOLOGY;
    const snap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'radiology_staff'), where('status', '==', 'active')),
    );
    return snap.docs.map(d => d.data() as ClinicRecord);
  },

  async getRadiologyCenter(id: string): Promise<ClinicRecord | null> {
    if (POSTER_MODE) return MOCK_ACTIVE_RADIOLOGY.find(c => c.id === id) ?? null;
    const snap = await getDoc(doc(db, 'users', id));
    return snap.exists() ? (snap.data() as ClinicRecord) : null;
  },
};
