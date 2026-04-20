import { collection, addDoc, getDocs, getDoc, query, where, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { LabOrder } from '@/src/types';

export const labService = {
  async getByPatient(patientId: string): Promise<LabOrder[]> {
    const q = query(collection(db, 'lab_orders'), where('patientId', '==', patientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as LabOrder));
  },

  async getByDoctor(doctorId: string): Promise<LabOrder[]> {
    const q = query(collection(db, 'lab_orders'), where('doctorId', '==', doctorId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as LabOrder));
  },

  async getByCenter(labCenterId: string): Promise<LabOrder[]> {
    const q = query(collection(db, 'lab_orders'), where('labCenterId', '==', labCenterId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as LabOrder));
  },

  async getById(id: string): Promise<LabOrder | undefined> {
    const snap = await getDoc(doc(db, 'lab_orders', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as LabOrder) : undefined;
  },

  async create(data: Omit<LabOrder, 'id'>): Promise<LabOrder> {
    const ref = await addDoc(collection(db, 'lab_orders'), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...data };
  },
};
