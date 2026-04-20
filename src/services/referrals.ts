import { collection, addDoc, getDocs, query, where, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { Referral } from '@/src/types';

export const referralService = {
  async create(data: Omit<Referral, 'id'>): Promise<Referral> {
    const ref = await addDoc(collection(db, 'referrals'), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...data };
  },

  async getByPatient(patientId: string): Promise<Referral[]> {
    const q = query(collection(db, 'referrals'), where('patientId', '==', patientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Referral));
  },

  async getByDoctor(doctorId: string): Promise<Referral[]> {
    const q = query(collection(db, 'referrals'), where('doctorId', '==', doctorId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Referral));
  },

  async getByCenter(centerId: string, type: 'lab' | 'radiology'): Promise<Referral[]> {
    const q = query(
      collection(db, 'referrals'),
      where('centerId', '==', centerId),
      where('type', '==', type),
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Referral));
  },

  async updateStatus(id: string, status: Referral['status']): Promise<void> {
    await updateDoc(doc(db, 'referrals', id), { status });
  },

  async complete(id: string, data: { findings?: string; impression?: string }): Promise<void> {
    await updateDoc(doc(db, 'referrals', id), {
      ...data,
      status: 'completed',
      completedAt: new Date().toISOString(),
    });
  },
};
