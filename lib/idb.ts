// Tiny IndexedDB wrapper: voice recordings are kept on the device, never uploaded.
export type Mark = { t: number; label: string };
export type Rec = { id: string; name: string; blob: Blob; mime: string; duration: number; created: number; marks: Mark[] };
const DB = "online-toolbox", STORE = "recordings";
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    if (typeof indexedDB === "undefined") return rej(new Error("IndexedDB is not available"));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((res, rej) => {
    const t = db.transaction(STORE, mode), q = f(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); res(q.result); };
    t.onerror = () => { db.close(); rej(t.error); }; t.onabort = () => { db.close(); rej(t.error ?? new Error("aborted")); };
  });
}
export const listRecs = () => tx<Rec[]>("readonly", (s) => s.getAll());
export const saveRec = (r: Rec) => tx<IDBValidKey>("readwrite", (s) => s.put(r));
export const deleteRec = (id: string) => tx<undefined>("readwrite", (s) => s.delete(id));
