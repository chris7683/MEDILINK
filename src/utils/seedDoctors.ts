import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';

export interface Doctor {
  id: string;
  userId?: string;  // Firebase Auth UID of the linked doctor account
  firstName: string;
  lastName: string;
  specialization: string;
  about: string;
  experience: number;
  rating: number;
}

const INITIAL_DOCTORS = [
  {
    id: 'dr-amr-hassan',
    firstName: 'Amr',
    lastName: 'Hassan',
    specialization: 'Internal Medicine',
    about: 'Specialist in internal medicine and chronic disease management. Experienced in diabetes, hypertension, and preventive care.',
    experience: 14,
    rating: 4.8,
  },
  {
    id: 'dr-khaled-mahmoud',
    firstName: 'Khaled',
    lastName: 'Mahmoud',
    specialization: 'Cardiology',
    about: 'Interventional cardiologist with expertise in echocardiography, cardiac catheterisation, and heart failure management.',
    experience: 18,
    rating: 4.9,
  },
  {
    id: 'dr-nada-ibrahim',
    firstName: 'Nada',
    lastName: 'Ibrahim',
    specialization: 'Dermatology',
    about: 'Board-certified dermatologist specialising in medical and cosmetic dermatology, acne, eczema, and laser treatments.',
    experience: 10,
    rating: 4.7,
  },
];

export async function seedDoctorsIfEmpty(): Promise<void> {
  const snap = await getDocs(collection(db, 'doctors'));
  if (!snap.empty) return;
  await Promise.all(
    INITIAL_DOCTORS.map(({ id, ...data }) =>
      setDoc(doc(db, 'doctors', id), data),
    ),
  );
}
