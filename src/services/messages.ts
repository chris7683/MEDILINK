import {
  collection, doc, getDoc, setDoc, getDocs, addDoc,
  updateDoc, query, where, orderBy, onSnapshot,
  serverTimestamp, Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { Conversation, Message } from '@/src/types';
import { POSTER_MODE } from '@/src/config/posterMode';
import { MOCK_DR_CONVERSATIONS, MOCK_MESSAGES_MAP, MOCK_MESSAGES } from '@/src/mocks/posterData';

function conversationId(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join('_');
}

export const messageService = {
  async getOrCreateConversation(
    myId: string, myName: string, otherId: string, otherName: string,
  ): Promise<string> {
    const cid = conversationId(myId, otherId);
    const ref = doc(db, 'conversations', cid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        participants: [myId, otherId],
        participantNames: [myName, otherName],
        lastMessage: '',
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0,
      });
    }
    return cid;
  },

  async getConversations(_userId: string): Promise<Conversation[]> {
    if (POSTER_MODE) return MOCK_DR_CONVERSATIONS;
    const q = query(collection(db, 'conversations'), where('participants', 'array-contains', _userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Conversation));
  },

  subscribeToMessages(
    _convId: string,
    callback: (messages: Message[]) => void,
  ): Unsubscribe {
    if (POSTER_MODE) {
      callback(MOCK_MESSAGES_MAP[_convId] ?? MOCK_MESSAGES);
      return () => {};
    }
    const q = query(
      collection(db, 'conversations', _convId, 'messages'),
      orderBy('timestamp', 'asc'),
    );
    return onSnapshot(q, snap => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
    });
  },

  async sendMessage(
    convId: string, senderId: string, senderName: string, text: string,
  ): Promise<void> {
    const msg: Omit<Message, 'id'> = {
      conversationId: convId,
      senderId,
      senderName,
      text,
      timestamp: new Date().toISOString(),
      read: false,
    };
    await addDoc(collection(db, 'conversations', convId, 'messages'), msg);
    await updateDoc(doc(db, 'conversations', convId), {
      lastMessage: text,
      lastMessageTime: new Date().toISOString(),
    });
  },
};
