import { collection, addDoc, getDocs, getDoc, query, where, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { Appointment } from '@/src/types';
import { POSTER_MODE } from '@/src/config/posterMode';
import { MOCK_DOCTOR_APPOINTMENTS, MOCK_PATIENT_APPOINTMENTS } from '@/src/mocks/posterData';

export const appointmentService = {
  async create(data: Omit<Appointment, 'id'>): Promise<Appointment> {
    const clean = Object.fromEntries(
      Object.entries({ ...data, createdAt: serverTimestamp() }).filter(([, v]) => v !== undefined)
    );
    const ref = await addDoc(collection(db, 'appointments'), clean);
    return { id: ref.id, ...data };
  },

  async getByPatient(_patientId: string): Promise<Appointment[]> {
    if (POSTER_MODE) return MOCK_PATIENT_APPOINTMENTS;
    const q = query(collection(db, 'appointments'), where('patientId', '==', _patientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment));
  },

  async getByDoctor(doctorId: string): Promise<Appointment[]> {
    if (POSTER_MODE) return MOCK_DOCTOR_APPOINTMENTS;
    const q = query(collection(db, 'appointments'), where('doctorId', '==', doctorId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment));
  },

  async getByDoctorIds(_ids: string[]): Promise<Appointment[]> {
    if (POSTER_MODE) return MOCK_DOCTOR_APPOINTMENTS;
    const unique = [...new Set(_ids.filter(Boolean))];
    if (!unique.length) return [];
    const q = query(collection(db, 'appointments'), where('doctorId', 'in', unique));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment));
  },

  async getById(id: string): Promise<Appointment | undefined> {
    const snap = await getDoc(doc(db, 'appointments', id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Appointment) : undefined;
  },

  async update(id: string, data: Partial<Omit<Appointment, 'id'>>): Promise<void> {
    await updateDoc(doc(db, 'appointments', id), data);
  },
};
