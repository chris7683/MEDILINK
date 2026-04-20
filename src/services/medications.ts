import { collection, addDoc, getDocs, getDoc, query, where, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { Medication } from '@/src/types';
import { POSTER_MODE } from '@/src/config/posterMode';
import { MOCK_MEDICATIONS } from '@/src/mocks/posterData';

export const medicationService = {
  async create(data: Omit<Medication, 'id'>): Promise<Medication> {
    const clean = Object.fromEntries(
      Object.entries({ ...data, createdAt: serverTimestamp() }).filter(([, v]) => v !== undefined)
    );
    const ref = await addDoc(collection(db, 'medications'), clean);
    return { id: ref.id, ...data };
  },

  async getByPatient(_patientId: string): Promise<Medication[]> {
    if (POSTER_MODE) return MOCK_MEDICATIONS;
    const q = query(collection(db, 'medications'), where('patientId', '==', _patientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Medication));
  },

  async getById(id: string): Promise<Medication | undefined> {
    if (POSTER_MODE) return MOCK_MEDICATIONS.find(m => m.id === id);
    const snap = await getDoc(doc(db, 'medications', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Medication) : undefined;
  },
};
