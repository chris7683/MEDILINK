import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { Patient } from '@/src/types';
import { POSTER_MODE } from '@/src/config/posterMode';
import { MOCK_PATIENTS } from '@/src/mocks/posterData';

export const patientService = {
  async getByUserId(userId: string): Promise<Patient | undefined> {
    if (POSTER_MODE) return MOCK_PATIENTS.find(p => p.id === userId) ?? MOCK_PATIENTS[0];
    const snap = await getDoc(doc(db, 'patients', userId));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Patient) : undefined;
  },

  async getById(id: string): Promise<Patient | undefined> {
    if (POSTER_MODE) return MOCK_PATIENTS.find(p => p.id === id) ?? MOCK_PATIENTS[0];
    const snap = await getDoc(doc(db, 'patients', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Patient) : undefined;
  },
};
