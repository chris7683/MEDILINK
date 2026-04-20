import { collection, addDoc, getDocs, getDoc, query, where, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { RadiologyOrder } from '@/src/types';

export const radiologyService = {
  async getByPatient(patientId: string): Promise<RadiologyOrder[]> {
    const q = query(collection(db, 'radiology_orders'), where('patientId', '==', patientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as RadiologyOrder));
  },

  async getByDoctor(doctorId: string): Promise<RadiologyOrder[]> {
    const q = query(collection(db, 'radiology_orders'), where('doctorId', '==', doctorId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as RadiologyOrder));
  },

  async getByCenter(radiologyCenterId: string): Promise<RadiologyOrder[]> {
    const q = query(collection(db, 'radiology_orders'), where('radiologyCenterId', '==', radiologyCenterId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as RadiologyOrder));
  },

  async getById(id: string): Promise<RadiologyOrder | undefined> {
    const snap = await getDoc(doc(db, 'radiology_orders', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as RadiologyOrder) : undefined;
  },

  async create(data: Omit<RadiologyOrder, 'id'>): Promise<RadiologyOrder> {
    const ref = await addDoc(collection(db, 'radiology_orders'), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...data };
  },
};
