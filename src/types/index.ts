export type UserRole = 'doctor_admin' | 'staff' | 'patient' | 'lab_staff' | 'radiology_staff' | 'super_admin';

export interface Clinic {
  id: string;
  name: string;
  logo?: string;
  address: string;
  phone: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status?: 'active' | 'pending' | 'rejected';
  clinicId?: string;
  avatar?: string;
  phone?: string;
  specialization?: string;
  profileComplete?: boolean;
  linkedDoctorId?: string;
  centerId?: string;
  centerName?: string;
}

export interface Patient {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodType?: string;
  allergies?: string[];
  conditions?: string[];
  lastVisit?: string;
  adherenceRate?: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  clinicId: string;
  date: string;
  time: string;
  duration: number;
  type: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  notes?: string;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantNames: string[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  prescribedBy: string;
  instructions?: string;
  adherenceRate: number;
}

export interface LabCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
}

export interface LabResult {
  testName: string;
  value: string;
  unit: string;
  normalRange: string;
  flag: 'normal' | 'high' | 'low' | 'critical';
}

export interface LabOrder {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  clinicId: string;
  labCenterId: string;
  labCenterName: string;
  orderedDate: string;
  resultDate?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  results: LabResult[];
  notes?: string;
}

export interface RadiologyCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
}

export interface RadiologyOrder {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  clinicId: string;
  radiologyCenterId: string;
  radiologyCenterName: string;
  modality: 'X-Ray' | 'CT' | 'MRI' | 'Ultrasound' | 'Mammography' | 'Echo' | 'DEXA';
  bodyPart: string;
  indication: string;
  orderedDate: string;
  reportDate?: string;
  status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
  impression?: string;
  report?: string;
}

export interface Referral {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  clinicId: string;
  type: 'lab' | 'radiology';
  centerId: string;
  centerName: string;
  notes?: string;
  status: 'pending' | 'received' | 'processing' | 'completed';
  createdAt: string;
  findings?: string;
  impression?: string;
  completedAt?: string;
}

export interface AdherenceLog {
  id: string;
  medicationId: string;
  patientId: string;
  date: string;
  taken: boolean;
  takenAt?: string;
}

export interface DoseLog {
  id: string;
  medicationId: string;
  patientId: string;
  date: string;        // YYYY-MM-DD
  status: 'taken' | 'skipped';
  takenAt?: string;    // HH:MM
  loggedAt: string;    // ISO timestamp
}
