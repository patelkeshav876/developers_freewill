const DB_NAME = 'freewill_audio_library';
const STORE_NAME = 'custom_tracks';
const DB_VERSION = 1;

function openAudioDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePersistedCustomTrack(meta, file) {
  try {
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({
        id: meta.id,
        title: meta.title,
        artist: meta.artist,
        album: meta.album,
        playlist: meta.playlist,
        mood: meta.mood,
        accentColor: meta.accentColor,
        coverImage: meta.coverImage,
        backgroundImage: meta.backgroundImage,
        scene: meta.scene,
        blob: file,
        createdAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op in restricted/private tabs
  }
}

export async function loadPersistedCustomTracks() {
  try {
    const db = await openAudioDb();
    const rows = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    return rows.map((row) => ({
      ...row,
      audioSrc: URL.createObjectURL(row.blob),
      isCustom: true,
    }));
  } catch {
    return [];
  }
}

export async function deletePersistedCustomTrack(id) {
  try {
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}
