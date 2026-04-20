import { collection, addDoc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { DoseLog } from '@/src/types';
import { POSTER_MODE } from '@/src/config/posterMode';
import { MOCK_DOSE_LOGS } from '@/src/mocks/posterData';

const mockLogs: DoseLog[] = [...MOCK_DOSE_LOGS];

export const doseLogService = {
  async log(data: Omit<DoseLog, 'id'>): Promise<DoseLog> {
    if (POSTER_MODE) {
      const entry: DoseLog = { id: `dl_${data.medicationId}_${data.date}`, ...data };
      const idx = mockLogs.findIndex(l => l.medicationId === data.medicationId && l.date === data.date);
      if (idx >= 0) mockLogs[idx] = entry; else mockLogs.unshift(entry);
      return entry;
    }
    const ref = await addDoc(collection(db, 'dose_logs'), data);
    return { id: ref.id, ...data };
  },

  async getByMedication(medicationId: string): Promise<DoseLog[]> {
    if (POSTER_MODE) {
      return mockLogs.filter(l => l.medicationId === medicationId)
        .sort((a, b) => b.date.localeCompare(a.date));
    }
    const q = query(
      collection(db, 'dose_logs'),
      where('medicationId', '==', medicationId),
      orderBy('date', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as DoseLog));
  },
};
