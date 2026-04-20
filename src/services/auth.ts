import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '@/src/config/firebase';
import { friendlyAuthError } from '@/src/utils/firebaseError';
import { UserProfile } from '@/src/types';

export const authService = {
  async login(email: string, password: string): Promise<UserProfile> {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, 'users', credential.user.uid));
      if (!snap.exists()) throw new Error('User profile not found.');
      const data = snap.data();
      return { id: snap.id, ...data, role: (data.role ?? '').trim() } as UserProfile;
    } catch (e) {
      throw new Error(friendlyAuthError(e));
    }
  },

  async getSession(): Promise<UserProfile | null> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return null;
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() } as UserProfile;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (e) {
      throw new Error(friendlyAuthError(e));
    }
  },

  async forgotPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (e) {
      throw new Error(friendlyAuthError(e));
    }
  },

  async signUp(email: string, password: string, firstName: string, lastName: string): Promise<UserProfile> {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;
      const profile: UserProfile = { id: uid, email, firstName, lastName, role: 'patient', profileComplete: false };
      await setDoc(doc(db, 'users', uid), profile);
      // Create the patient health record (populated further in complete-profile)
      await setDoc(doc(db, 'patients', uid), {
        id: uid,
        userId: uid,
        firstName,
        lastName,
        email,
        allergies: [],
        conditions: [],
        adherenceRate: 0,
      });
      return profile;
    } catch (e) {
      throw new Error(friendlyAuthError(e));
    }
  },

  async signUpCenter(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    centerName: string;
    centerType: 'clinic' | 'lab' | 'radiology';
  }): Promise<void> {
    try {
      const roleMap = {
        clinic: 'doctor_admin',
        lab: 'lab_staff',
        radiology: 'radiology_staff',
      } as const;

      const credential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const uid = credential.user.uid;

      const profile = {
        id: uid,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: roleMap[data.centerType],
        status: 'pending',
        centerName: data.centerName,
      };

      await setDoc(doc(db, 'users', uid), profile);
      await setDoc(doc(db, 'pending_registrations', uid), {
        uid,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        role: roleMap[data.centerType],
        centerType: data.centerType,
        centerName: data.centerName,
        registeredAt: serverTimestamp(),
      });

      // For clinics, create a doctor profile so appointments can be linked by user.id
      if (data.centerType === 'clinic') {
        await setDoc(doc(db, 'doctors', uid), {
          userId: uid,
          firstName: data.firstName,
          lastName: data.lastName,
          specialization: '',
          about: '',
          experience: 0,
          rating: 5.0,
        });
      }

      await signOut(auth);
    } catch (e) {
      throw new Error(friendlyAuthError(e));
    }
  },

  async activateAccount(email: string, password: string): Promise<void> {
    try {
      // Look up pending user by email
      const pendingQ = query(
        collection(db, 'pending_users'),
        where('email', '==', email),
      );
      const pendingSnap = await getDocs(pendingQ);
      if (pendingSnap.empty) throw new Error('No pending account found for this email.');

      const pendingDoc = pendingSnap.docs[0];
      const pendingData = pendingDoc.data();

      // Create Firebase Auth user
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;

      // Write Firestore profile
      const profile: UserProfile = {
        id: uid,
        email,
        firstName: pendingData.firstName,
        lastName: pendingData.lastName,
        role: pendingData.role ?? 'patient',
        ...(pendingData.clinicId ? { clinicId: pendingData.clinicId } : {}),
        ...(pendingData.centerId ? { centerId: pendingData.centerId } : {}),
        ...(pendingData.phone ? { phone: pendingData.phone } : {}),
      };
      await setDoc(doc(db, 'users', uid), profile);

      // Remove pending entry
      await deleteDoc(doc(db, 'pending_users', pendingDoc.id));

      // Sign out so user must log in explicitly
      await signOut(auth);
    } catch (e) {
      // Re-throw already-friendly errors as-is
      if (e instanceof Error && !(e as unknown as { code?: string }).code) {
        throw e;
      }
      throw new Error(friendlyAuthError(e));
    }
  },
};
