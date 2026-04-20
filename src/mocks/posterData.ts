import { Appointment, Medication, Conversation, Message, Patient, DoseLog } from '@/src/types';
import { PendingRegistration, ClinicRecord } from '@/src/services/admin';

// ─── Doctor-side appointments ──────────────────────────────────────────────
export const MOCK_DOCTOR_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt1', clinicId: 'clinic1',
    patientId: 'mock-p1', patientName: 'Jane Doe',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Routine Checkup', date: '2026-03-31', time: '09:00', duration: 30,
    status: 'upcoming', notes: '',
  },
  {
    id: 'apt2', clinicId: 'clinic1',
    patientId: 'mock-p2', patientName: 'Sarah Johnson',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Consultation', date: '2026-03-31', time: '10:30', duration: 30,
    status: 'upcoming', notes: '',
  },
  {
    id: 'apt3', clinicId: 'clinic1',
    patientId: 'mock-p3', patientName: 'Michael Chen',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Follow-up Visit', date: '2026-03-31', time: '14:00', duration: 30,
    status: 'upcoming', notes: '',
  },
  {
    id: 'apt4', clinicId: 'clinic1',
    patientId: 'mock-p1', patientName: 'Jane Doe',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Diabetes Review', date: '2026-04-02', time: '11:00', duration: 45,
    status: 'upcoming', notes: '',
  },
  {
    id: 'apt5', clinicId: 'clinic1',
    patientId: 'mock-p2', patientName: 'Sarah Johnson',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Blood Pressure Check', date: '2026-03-28', time: '15:00', duration: 30,
    status: 'completed', notes: 'BP stable, continue current dosage',
  },
  {
    id: 'apt6', clinicId: 'clinic1',
    patientId: 'mock-p3', patientName: 'Michael Chen',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'General Checkup', date: '2026-03-20', time: '09:00', duration: 30,
    status: 'completed', notes: '',
  },
];

// ─── Patient-side appointments ─────────────────────────────────────────────
export const MOCK_PATIENT_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt1', clinicId: 'clinic1',
    patientId: 'mock-p1', patientName: 'Jane Doe',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Routine Checkup', date: '2026-03-31', time: '09:00', duration: 30,
    status: 'upcoming', notes: '',
  },
  {
    id: 'apt4', clinicId: 'clinic1',
    patientId: 'mock-p1', patientName: 'Jane Doe',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Diabetes Review', date: '2026-04-05', time: '11:00', duration: 45,
    status: 'upcoming', notes: '',
  },
  {
    id: 'apt5', clinicId: 'clinic1',
    patientId: 'mock-p1', patientName: 'Jane Doe',
    doctorId: 'mock-dr1', doctorName: 'Dr. Lara Ghazal',
    type: 'Blood Pressure Check', date: '2026-03-15', time: '15:00', duration: 30,
    status: 'completed', notes: 'BP stable, continue medication',
  },
];

// ─── Medications ───────────────────────────────────────────────────────────
export const MOCK_MEDICATIONS: Medication[] = [
  {
    id: 'med1', patientId: 'mock-p1', name: 'Metformin', dosage: '500mg',
    frequency: 'Twice daily', startDate: '2026-03-01',
    prescribedBy: 'Dr. Lara Ghazal', adherenceRate: 87,
  },
  {
    id: 'med2', patientId: 'mock-p1', name: 'Lisinopril', dosage: '10mg',
    frequency: 'Once daily', startDate: '2026-02-15',
    prescribedBy: 'Dr. Lara Ghazal', adherenceRate: 92,
  },
  {
    id: 'med3', patientId: 'mock-p1', name: 'Vitamin D3', dosage: '2000 IU',
    frequency: 'Once daily', startDate: '2026-03-01',
    prescribedBy: 'Dr. Lara Ghazal', adherenceRate: 75,
  },
];

// ─── Dose Logs ─────────────────────────────────────────────────────────────
const d = (daysAgo: number) => {
  const dt = new Date(); dt.setDate(dt.getDate() - daysAgo);
  return dt.toISOString().split('T')[0];
};

export const MOCK_DOSE_LOGS: DoseLog[] = [
  // Metformin (med1) — last 7 days, mostly taken (today not logged — buttons will show)
  { id: 'dl2',  medicationId: 'med1', patientId: 'mock-p1', date: d(1), status: 'taken',   takenAt: '08:12', loggedAt: new Date().toISOString() },
  { id: 'dl3',  medicationId: 'med1', patientId: 'mock-p1', date: d(2), status: 'skipped', loggedAt: new Date().toISOString() },
  { id: 'dl4',  medicationId: 'med1', patientId: 'mock-p1', date: d(3), status: 'taken',   takenAt: '07:55', loggedAt: new Date().toISOString() },
  { id: 'dl5',  medicationId: 'med1', patientId: 'mock-p1', date: d(4), status: 'taken',   takenAt: '08:30', loggedAt: new Date().toISOString() },
  { id: 'dl6',  medicationId: 'med1', patientId: 'mock-p1', date: d(5), status: 'taken',   takenAt: '08:00', loggedAt: new Date().toISOString() },
  { id: 'dl7',  medicationId: 'med1', patientId: 'mock-p1', date: d(6), status: 'taken',   takenAt: '08:20', loggedAt: new Date().toISOString() },
  // Lisinopril (med2) — last 7 days, high adherence (today not logged)
  { id: 'dl9',  medicationId: 'med2', patientId: 'mock-p1', date: d(1), status: 'taken',   takenAt: '09:05', loggedAt: new Date().toISOString() },
  { id: 'dl10', medicationId: 'med2', patientId: 'mock-p1', date: d(2), status: 'taken',   takenAt: '08:58', loggedAt: new Date().toISOString() },
  { id: 'dl11', medicationId: 'med2', patientId: 'mock-p1', date: d(3), status: 'taken',   takenAt: '09:10', loggedAt: new Date().toISOString() },
  { id: 'dl12', medicationId: 'med2', patientId: 'mock-p1', date: d(4), status: 'skipped', loggedAt: new Date().toISOString() },
  { id: 'dl13', medicationId: 'med2', patientId: 'mock-p1', date: d(5), status: 'taken',   takenAt: '09:00', loggedAt: new Date().toISOString() },
  { id: 'dl14', medicationId: 'med2', patientId: 'mock-p1', date: d(6), status: 'taken',   takenAt: '08:45', loggedAt: new Date().toISOString() },
  // Vitamin D3 (med3) — last 7 days, some missed (today not logged)
  { id: 'dl16', medicationId: 'med3', patientId: 'mock-p1', date: d(1), status: 'skipped', loggedAt: new Date().toISOString() },
  { id: 'dl17', medicationId: 'med3', patientId: 'mock-p1', date: d(2), status: 'skipped', loggedAt: new Date().toISOString() },
  { id: 'dl18', medicationId: 'med3', patientId: 'mock-p1', date: d(3), status: 'taken',   takenAt: '10:00', loggedAt: new Date().toISOString() },
  { id: 'dl19', medicationId: 'med3', patientId: 'mock-p1', date: d(4), status: 'taken',   takenAt: '09:30', loggedAt: new Date().toISOString() },
  { id: 'dl20', medicationId: 'med3', patientId: 'mock-p1', date: d(5), status: 'skipped', loggedAt: new Date().toISOString() },
  { id: 'dl21', medicationId: 'med3', patientId: 'mock-p1', date: d(6), status: 'taken',   takenAt: '09:15', loggedAt: new Date().toISOString() },
];

// ─── Patients (for doctor's patient list) ─────────────────────────────────
export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'mock-p1', userId: 'mock-p1', firstName: 'Jane', lastName: 'Doe',
    email: 'jane.doe@example.com', phone: '+1 555 0101',
    dateOfBirth: '1990-05-14', gender: 'female', bloodType: 'A+',
    conditions: ['Type 2 Diabetes', 'Hypertension'], adherenceRate: 87,
  },
  {
    id: 'mock-p2', userId: 'mock-p2', firstName: 'Sarah', lastName: 'Johnson',
    email: 'sarah.j@example.com', phone: '+1 555 0102',
    dateOfBirth: '1985-11-22', gender: 'female', bloodType: 'O+',
    conditions: ['Hypertension'], adherenceRate: 92,
  },
  {
    id: 'mock-p3', userId: 'mock-p3', firstName: 'Michael', lastName: 'Chen',
    email: 'm.chen@example.com', phone: '+1 555 0103',
    dateOfBirth: '1978-03-07', gender: 'male', bloodType: 'B+',
    conditions: ['Asthma'], adherenceRate: 78,
  },
];

// ─── Conversations ─────────────────────────────────────────────────────────
export const MOCK_DR_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv1',
    participants: ['mock-dr1', 'mock-p1'],
    participantNames: ['Lara Ghazal', 'Jane Doe'],
    lastMessage: "I've been feeling much better after starting the medication",
    lastMessageTime: new Date(Date.now() - 1800000).toISOString(),
    unreadCount: 2,
  },
  {
    id: 'conv2',
    participants: ['mock-dr1', 'mock-p2'],
    participantNames: ['Lara Ghazal', 'Sarah Johnson'],
    lastMessage: 'Do I need to fast before the blood test tomorrow?',
    lastMessageTime: new Date(Date.now() - 7200000).toISOString(),
    unreadCount: 1,
  },
  {
    id: 'conv3',
    participants: ['mock-dr1', 'mock-p3'],
    participantNames: ['Lara Ghazal', 'Michael Chen'],
    lastMessage: 'I used my inhaler twice last night, is that normal?',
    lastMessageTime: new Date(Date.now() - 10800000).toISOString(),
    unreadCount: 3,
  },
];

export const MOCK_PATIENT_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv1',
    participants: ['mock-dr1', 'mock-p1'],
    participantNames: ['Dr. Lara Ghazal', 'Jane Doe'],
    lastMessage: 'Your results look normal. Keep taking your medication as prescribed.',
    lastMessageTime: new Date(Date.now() - 1800000).toISOString(),
    unreadCount: 1,
  },
];

// ─── Messages per conversation ─────────────────────────────────────────────
const MESSAGES_CONV1: Message[] = [
  {
    id: 'msg1', conversationId: 'conv1', senderId: 'mock-p1', senderName: 'Jane Doe',
    text: 'Good morning Doctor. I have been having mild headaches since starting the new medication.',
    timestamp: new Date(Date.now() - 86400000).toISOString(), read: true,
  },
  {
    id: 'msg2', conversationId: 'conv1', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Good morning Jane. Headaches are common in the first week. Are they affecting your daily routine?',
    timestamp: new Date(Date.now() - 82800000).toISOString(), read: true,
  },
  {
    id: 'msg3', conversationId: 'conv1', senderId: 'mock-p1', senderName: 'Jane Doe',
    text: 'No, they are quite mild. My blood sugar this morning was 9.2 mmol/L, a bit high.',
    timestamp: new Date(Date.now() - 79200000).toISOString(), read: true,
  },
  {
    id: 'msg4', conversationId: 'conv1', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'That is slightly elevated. Did you eat before testing? Try testing again after fasting overnight.',
    timestamp: new Date(Date.now() - 75600000).toISOString(), read: true,
  },
  {
    id: 'msg5', conversationId: 'conv1', senderId: 'mock-p1', senderName: 'Jane Doe',
    text: 'I did eat around 10pm. I will test fasting tomorrow morning and let you know.',
    timestamp: new Date(Date.now() - 72000000).toISOString(), read: true,
  },
  {
    id: 'msg6', conversationId: 'conv1', senderId: 'mock-p1', senderName: 'Jane Doe',
    text: 'Fasting result this morning was 7.4 mmol/L. Also my BP was 128/82, much better!',
    timestamp: new Date(Date.now() - 3600000).toISOString(), read: false,
  },
  {
    id: 'msg7', conversationId: 'conv1', senderId: 'mock-p1', senderName: 'Jane Doe',
    text: "I've been feeling much better overall since starting the Metformin. Thank you Doctor!",
    timestamp: new Date(Date.now() - 1800000).toISOString(), read: false,
  },
];

const MESSAGES_CONV2: Message[] = [
  {
    id: 'msg1', conversationId: 'conv2', senderId: 'mock-p2', senderName: 'Sarah Johnson',
    text: 'Hello Dr. Ghazal, I wanted to ask about my blood pressure readings this week.',
    timestamp: new Date(Date.now() - 86400000).toISOString(), read: true,
  },
  {
    id: 'msg2', conversationId: 'conv2', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Of course Sarah, what readings have you been getting at home?',
    timestamp: new Date(Date.now() - 82800000).toISOString(), read: true,
  },
  {
    id: 'msg3', conversationId: 'conv2', senderId: 'mock-p2', senderName: 'Sarah Johnson',
    text: 'Morning readings have been between 138/88 and 145/92. Evening is usually lower around 132/84.',
    timestamp: new Date(Date.now() - 79200000).toISOString(), read: true,
  },
  {
    id: 'msg4', conversationId: 'conv2', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Morning spikes can be normal. Are you taking your Amlodipine at the same time each day?',
    timestamp: new Date(Date.now() - 75600000).toISOString(), read: true,
  },
  {
    id: 'msg5', conversationId: 'conv2', senderId: 'mock-p2', senderName: 'Sarah Johnson',
    text: 'Yes always at 8am. I also reduced my salt intake this week as you suggested.',
    timestamp: new Date(Date.now() - 72000000).toISOString(), read: true,
  },
  {
    id: 'msg6', conversationId: 'conv2', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Great effort on the diet changes. I have ordered a blood panel to check your kidney function and electrolytes.',
    timestamp: new Date(Date.now() - 14400000).toISOString(), read: true,
  },
  {
    id: 'msg7', conversationId: 'conv2', senderId: 'mock-p2', senderName: 'Sarah Johnson',
    text: 'Do I need to fast before the blood test tomorrow?',
    timestamp: new Date(Date.now() - 7200000).toISOString(), read: false,
  },
];

const MESSAGES_CONV3: Message[] = [
  {
    id: 'msg1', conversationId: 'conv3', senderId: 'mock-p3', senderName: 'Michael Chen',
    text: 'Dr. Ghazal, I had a bad asthma episode last night. Woke up wheezing around 2am.',
    timestamp: new Date(Date.now() - 86400000).toISOString(), read: true,
  },
  {
    id: 'msg2', conversationId: 'conv3', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Sorry to hear that Michael. Did you use your rescue inhaler? How long did the episode last?',
    timestamp: new Date(Date.now() - 82800000).toISOString(), read: true,
  },
  {
    id: 'msg3', conversationId: 'conv3', senderId: 'mock-p3', senderName: 'Michael Chen',
    text: 'Yes I used it twice and it helped after about 20 minutes. This is the third night this week.',
    timestamp: new Date(Date.now() - 79200000).toISOString(), read: true,
  },
  {
    id: 'msg4', conversationId: 'conv3', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Three nocturnal episodes in one week is concerning. Has anything changed at home — new pets, dust, cleaning products?',
    timestamp: new Date(Date.now() - 75600000).toISOString(), read: true,
  },
  {
    id: 'msg5', conversationId: 'conv3', senderId: 'mock-p3', senderName: 'Michael Chen',
    text: 'We got a new carpet installed last week actually. Could that be the trigger?',
    timestamp: new Date(Date.now() - 72000000).toISOString(), read: true,
  },
  {
    id: 'msg6', conversationId: 'conv3', senderId: 'mock-dr1', senderName: 'Lara Ghazal',
    text: 'Very likely. New carpets release VOCs that can trigger asthma. Ventilate the room well and vacuum daily.',
    timestamp: new Date(Date.now() - 36000000).toISOString(), read: true,
  },
  {
    id: 'msg7', conversationId: 'conv3', senderId: 'mock-p3', senderName: 'Michael Chen',
    text: 'I used my inhaler twice last night, is that normal? Chest still feels a bit tight this morning.',
    timestamp: new Date(Date.now() - 10800000).toISOString(), read: false,
  },
  {
    id: 'msg8', conversationId: 'conv3', senderId: 'mock-p3', senderName: 'Michael Chen',
    text: 'Peak flow reading is 68% of my personal best. Should I be worried?',
    timestamp: new Date(Date.now() - 9000000).toISOString(), read: false,
  },
  {
    id: 'msg9', conversationId: 'conv3', senderId: 'mock-p3', senderName: 'Michael Chen',
    text: 'I am feeling a bit better now after sitting up. Still worried about tonight.',
    timestamp: new Date(Date.now() - 7200000).toISOString(), read: false,
  },
];

export const MOCK_MESSAGES_MAP: Record<string, Message[]> = {
  conv1: MESSAGES_CONV1,
  conv2: MESSAGES_CONV2,
  conv3: MESSAGES_CONV3,
};

export const MOCK_MESSAGES: Message[] = MESSAGES_CONV1;

// ─── Pending Registrations (for super admin) ──────────────────────────────
export const MOCK_PENDING_REGISTRATIONS: PendingRegistration[] = [
  {
    uid: 'pending-lab1',
    firstName: 'Rania',
    lastName: 'Mansour',
    email: 'rania.mansour@nilelab.com',
    role: 'lab_staff',
    centerType: 'lab',
    centerName: 'Nile Diagnostic Lab',
    registeredAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    uid: 'pending-rad1',
    firstName: 'Karim',
    lastName: 'Haddad',
    email: 'k.haddad@cairoradiology.com',
    role: 'radiology_staff',
    centerType: 'radiology',
    centerName: 'Cairo Advanced Radiology',
    registeredAt: new Date(Date.now() - 18000000).toISOString(),
  },
  {
    uid: 'pending-lab2',
    firstName: 'Sara',
    lastName: 'El-Amin',
    email: 'sara@alphamedlab.com',
    role: 'lab_staff',
    centerType: 'lab',
    centerName: 'Alpha Medical Laboratory',
    registeredAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    uid: 'pending-rad2',
    firstName: 'Omar',
    lastName: 'Farouk',
    email: 'o.farouk@scanplus.com',
    role: 'radiology_staff',
    centerType: 'radiology',
    centerName: 'ScanPlus Imaging Center',
    registeredAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    uid: 'pending-clinic1',
    firstName: 'Dina',
    lastName: 'Youssef',
    email: 'dina@healclinic.com',
    role: 'doctor_admin',
    centerType: 'clinic',
    centerName: 'Heal Family Clinic',
    registeredAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const MOCK_PENDING_REGS_STATE: PendingRegistration[] = [...MOCK_PENDING_REGISTRATIONS];

// ─── Active Centers (for admin browse tabs) ───────────────────────────────
export const MOCK_ACTIVE_CLINICS: ClinicRecord[] = [
  { id: 'clinic1', centerName: 'MediLink Clinic', firstName: 'Lara', lastName: 'Ghazal', email: 'lara@medilink.com' },
  { id: 'clinic2', centerName: 'Sunrise Medical Center', firstName: 'Ahmed', lastName: 'Khalil', email: 'ahmed@sunrise.com' },
  { id: 'clinic3', centerName: 'Green Valley Clinic', firstName: 'Mona', lastName: 'Saad', email: 'mona@greenvalley.com' },
];

export const MOCK_ACTIVE_LABS: ClinicRecord[] = [
  { id: 'lab1', centerName: 'BioTest Laboratories', firstName: 'Hassan', lastName: 'Nour', email: 'hassan@biotest.com' },
  { id: 'lab2', centerName: 'MedLab Express', firstName: 'Layla', lastName: 'Ibrahim', email: 'layla@medlab.com' },
];

export const MOCK_ACTIVE_RADIOLOGY: ClinicRecord[] = [
  { id: 'rad1', centerName: 'ClearScan Radiology', firstName: 'Tarek', lastName: 'Aziz', email: 'tarek@clearscan.com' },
  { id: 'rad2', centerName: 'Precision Imaging', firstName: 'Nadia', lastName: 'Rashid', email: 'nadia@precision.com' },
];
