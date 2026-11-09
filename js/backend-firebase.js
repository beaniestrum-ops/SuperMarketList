import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, getDocFromServer, onSnapshot, setDoc, updateDoc, writeBatch,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

export function createFirebaseService(config) {
  const app = initializeApp(config);
  // The local cache is what lets the list open and accept changes with no signal in the store.
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });

  const withoutId = ({ id, ...rest }) => rest;

  function openList(code) {
    const items = collection(db, 'lists', code, 'items');
    const learned = collection(db, 'lists', code, 'learned');

    return {
      demo: false,

      subscribe({ onItems, onLearned, onStatus, onError }) {
        const stopItems = onSnapshot(items, { includeMetadataChanges: true }, (snap) => {
          onItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          onStatus(snap.metadata.hasPendingWrites || snap.metadata.fromCache ? 'pending' : 'synced');
        }, onError);
        const stopLearned = onSnapshot(learned, (snap) => {
          onLearned(Object.fromEntries(snap.docs.map((d) => [d.id, d.data().category])));
        }, onError);
        return () => { stopItems(); stopLearned(); };
      },

      add: (item) => setDoc(doc(items, item.id), withoutId(item)),
      update: (id, patch) => updateDoc(doc(items, id), patch),
      remove(ids) {
        const batch = writeBatch(db);
        ids.forEach((id) => batch.delete(doc(items, id)));
        return batch.commit();
      },
      restore(list) {
        const batch = writeBatch(db);
        list.forEach((item) => batch.set(doc(items, item.id), withoutId(item)));
        return batch.commit();
      },
      setLearned: (key, category) => setDoc(doc(learned, key), { category }),
    };
  }

  return {
    openList,
    createList: (code) => setDoc(doc(db, 'lists', code), { createdAt: Date.now() }),
    listExists: async (code) => (await getDocFromServer(doc(db, 'lists', code))).exists(),
    readHandoff: async () => {
      const snap = await getDocFromServer(doc(db, 'handoff', 'current'));
      return snap.exists() ? snap.data().code : null;
    },
  };
}
