// Tiny IndexedDB key-value store used to recover an editing session after a crash or reload.
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("zehnix-pdf-session", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("s");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
const run = async <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> => {
  try {
    const d = await open();
    return await new Promise<T>((ok, no) => { const r = fn(d.transaction("s", mode).objectStore("s")); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  } catch { return undefined; }
};
export const saveSession = (k: string, v: unknown) => run("readwrite", (s) => s.put(v, k));
export const loadSession = (k: string) => run<any>("readonly", (s) => s.get(k));
export const clearSession = (k: string) => run("readwrite", (s) => s.delete(k));
