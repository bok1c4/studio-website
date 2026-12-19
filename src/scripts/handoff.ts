/**
 * Carries files from one page to the next in this browser tab (the assistant
 * to the booking form). Files stay in the visitor's browser, in IndexedDB, and
 * are removed as soon as the booking page picks them up.
 */
const DB = 'studio-handoff';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFiles(files: File[]) {
  try {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(files, 'pending');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* Private browsing can block IndexedDB; the description still goes across. */
  }
}

export async function takeFiles(): Promise<File[]> {
  try {
    const db = await open();
    const files = await new Promise<File[]>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const req = store.get('pending');
      req.onsuccess = () => {
        store.delete('pending');
        resolve((req.result as File[] | undefined) ?? []);
      };
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return files;
  } catch {
    return [];
  }
}
