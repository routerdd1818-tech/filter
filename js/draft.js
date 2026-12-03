// Lightweight IndexedDB store for optional Draft Auto-Recovery & Imported .cube 3D LUTs
// Zero external dependencies; gracefully no-ops if IndexedDB is blocked in private browsing.

const DB_NAME = 'koma-storage-v1';
const DB_VERSION = 1;
const STORE_DRAFTS = 'drafts';
const STORE_LUTS = 'luts';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS);
      }
      if (!db.objectStoreNames.contains(STORE_LUTS)) {
        db.createObjectStore(STORE_LUTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function runTx(storeName, mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    try {
      result = fn(store);
    } catch (err) {
      db.close();
      reject(err);
      return;
    }
    tx.oncomplete = () => {
      db.close();
      resolve(result && 'result' in result ? result.result : result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('IndexedDB tx error'));
    };
  });
}

export async function saveDraft(record) {
  try {
    await runTx(STORE_DRAFTS, 'readwrite', (store) => store.put(record, 'current'));
    return true;
  } catch {
    return false;
  }
}

export async function loadDraft() {
  try {
    return await runTx(STORE_DRAFTS, 'readonly', (store) => store.get('current'));
  } catch {
    return null;
  }
}

export async function clearDraft() {
  try {
    await runTx(STORE_DRAFTS, 'readwrite', (store) => store.delete('current'));
    return true;
  } catch {
    return false;
  }
}

export async function saveLut(lutRecord) {
  try {
    await runTx(STORE_LUTS, 'readwrite', (store) => store.put(lutRecord));
    return true;
  } catch {
    return false;
  }
}

export async function loadAllLuts() {
  try {
    const items = await runTx(STORE_LUTS, 'readonly', (store) => store.getAll());
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export async function deleteLut(id) {
  try {
    await runTx(STORE_LUTS, 'readwrite', (store) => store.delete(id));
    return true;
  } catch {
    return false;
  }
}
