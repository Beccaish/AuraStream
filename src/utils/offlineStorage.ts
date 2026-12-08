import { CategoryId, VideoItem } from '../data/videos';

const DB_NAME = 'aurastream_offline_v1';
const DB_VERSION = 1;
const STORE_BLOBS = 'blobs';
const STORE_LOCAL_VIDEOS = 'localVideos';

interface StoredBlobRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  downloadedAt: number;
}

interface StoredLocalVideoRecord {
  id: string;
  title: string;
  category: CategoryId;
  duration: string;
  takeaway: string;
  channel: string;
  sizeBytes: number;
  mimeType: string;
  addedAt: number;
  thumbnailDataUrl?: string;
}

export interface OfflineManifest {
  downloadedIds: string[];
  sizesById: Record<string, number>;
  localItems: VideoItem[];
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(1)} MB`;
}

function openOfflineDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Offline storage is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_LOCAL_VIDEOS)) {
        db.createObjectStore(STORE_LOCAL_VIDEOS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Unable to open offline storage database.'));
  });
}

function txPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const totalSec = Math.round(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function extractVideoMetadata(
  file: File
): Promise<{ duration: string; thumbnailDataUrl?: string }> {
  return new Promise((resolve) => {
    const tempUrl = URL.createObjectURL(file);
    const videoEl = document.createElement('video');
    let settled = false;

    const finish = (duration: string, thumbnailDataUrl?: string) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(tempUrl);
      videoEl.removeAttribute('src');
      resolve({ duration, thumbnailDataUrl });
    };

    const timer = window.setTimeout(() => finish('Local', undefined), 4000);

    videoEl.preload = 'metadata';
    videoEl.muted = true;
    videoEl.playsInline = true;

    videoEl.onloadedmetadata = () => {
      const durationLabel = formatDurationSeconds(videoEl.duration);
      const targetTime = Number.isFinite(videoEl.duration)
        ? Math.min(1.2, Math.max(0.1, videoEl.duration * 0.15))
        : 0.2;
      videoEl.currentTime = targetTime;

      videoEl.onseeked = () => {
        try {
          const canvas = document.createElement('canvas');
          const w = videoEl.videoWidth || 480;
          const h = videoEl.videoHeight || 270;
          const scale = Math.min(1, 480 / w);
          canvas.width = Math.round(w * scale);
          canvas.height = Math.round(h * scale);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
            window.clearTimeout(timer);
            finish(durationLabel, dataUrl);
            return;
          }
        } catch {
          // Ignore canvas taint/codec errors and keep duration
        }
        window.clearTimeout(timer);
        finish(durationLabel, undefined);
      };
    };

    videoEl.onerror = () => {
      window.clearTimeout(timer);
      finish('Local', undefined);
    };

    videoEl.src = tempUrl;
  });
}

export async function getOfflineManifest(): Promise<OfflineManifest> {
  const db = await openOfflineDB();
  try {
    const tx = db.transaction([STORE_BLOBS, STORE_LOCAL_VIDEOS], 'readonly');
    const blobsStore = tx.objectStore(STORE_BLOBS);
    const localsStore = tx.objectStore(STORE_LOCAL_VIDEOS);

    const [blobKeys, allBlobs, allLocals] = await Promise.all([
      txPromise(blobsStore.getAllKeys()),
      txPromise(blobsStore.getAll()) as Promise<StoredBlobRecord[]>,
      txPromise(localsStore.getAll()) as Promise<StoredLocalVideoRecord[]>,
    ]);

    const downloadedIds = blobKeys.map(String);
    const sizesById: Record<string, number> = {};
    for (const rec of allBlobs) {
      sizesById[rec.id] = rec.sizeBytes;
    }

    const localItems: VideoItem[] = allLocals
      .sort((a, b) => b.addedAt - a.addedAt)
      .map((rec) => ({
        id: rec.id,
        youtubeId: '',
        title: rec.title,
        channel: rec.channel,
        category: rec.category,
        duration: rec.duration,
        ageRange: '7-9',
        takeaway: rec.takeaway,
        offlineVideoUrl: 'local-indexeddb',
        offlineSizeLabel: formatBytes(rec.sizeBytes),
        customThumbnailUrl: rec.thumbnailDataUrl,
        isLocalImport: true,
      }));

    return { downloadedIds, sizesById, localItems };
  } finally {
    db.close();
  }
}

export async function downloadVideoToOffline(
  video: VideoItem,
  onProgress?: (percent: number) => void
): Promise<number> {
  if (!video.offlineVideoUrl || video.offlineVideoUrl === 'local-indexeddb') {
    throw new Error('This video does not have a downloadable stream.');
  }

  const response = await fetch(video.offlineVideoUrl, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}.`);
  }

  const contentType = response.headers.get('content-type') || 'video/mp4';
  const contentLengthHeader = response.headers.get('content-length');
  const totalBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) : 0;

  let blob: Blob;
  if (response.body) {
    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const bufferCopy = new Uint8Array(value.byteLength);
        bufferCopy.set(value);
        chunks.push(bufferCopy);
        receivedBytes += value.byteLength;
        if (onProgress) {
          if (totalBytes > 0) {
            onProgress(Math.min(99, Math.round((receivedBytes / totalBytes) * 100)));
          } else {
            onProgress(Math.min(95, Math.round(receivedBytes / (250 * 1024))));
          }
        }
      }
    }
    blob = new Blob(chunks, { type: contentType });
  } else {
    blob = await response.blob();
  }

  const db = await openOfflineDB();
  try {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    const store = tx.objectStore(STORE_BLOBS);
    const record: StoredBlobRecord = {
      id: video.id,
      blob,
      mimeType: blob.type || contentType,
      sizeBytes: blob.size,
      downloadedAt: Date.now(),
    };
    await txPromise(store.put(record));
    onProgress?.(100);
    return blob.size;
  } finally {
    db.close();
  }
}

export async function saveLocalDeviceVideo(
  file: File,
  title: string,
  category: CategoryId
): Promise<{ item: VideoItem; sizeBytes: number }> {
  const { duration, thumbnailDataUrl } = await extractVideoMetadata(file);
  const cleanTitle =
    title.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const blobRecord: StoredBlobRecord = {
    id,
    blob: file,
    mimeType: file.type || 'video/mp4',
    sizeBytes: file.size,
    downloadedAt: Date.now(),
  };

  const localRecord: StoredLocalVideoRecord = {
    id,
    title: cleanTitle,
    category,
    duration,
    takeaway: 'Saved directly from your device so kids can watch anytime with zero internet.',
    channel: 'My Device Library',
    sizeBytes: file.size,
    mimeType: file.type || 'video/mp4',
    addedAt: Date.now(),
    thumbnailDataUrl,
  };

  const db = await openOfflineDB();
  try {
    const tx = db.transaction([STORE_BLOBS, STORE_LOCAL_VIDEOS], 'readwrite');
    await Promise.all([
      txPromise(tx.objectStore(STORE_BLOBS).put(blobRecord)),
      txPromise(tx.objectStore(STORE_LOCAL_VIDEOS).put(localRecord)),
    ]);

    const item: VideoItem = {
      id,
      youtubeId: '',
      title: cleanTitle,
      channel: 'My Device Library',
      category,
      duration,
      ageRange: '7-9',
      takeaway: localRecord.takeaway,
      offlineVideoUrl: 'local-indexeddb',
      offlineSizeLabel: formatBytes(file.size),
      customThumbnailUrl: thumbnailDataUrl,
      isLocalImport: true,
    };

    return { item, sizeBytes: file.size };
  } finally {
    db.close();
  }
}

export async function getOfflineBlobUrl(id: string): Promise<string | null> {
  const db = await openOfflineDB();
  try {
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const rec = (await txPromise(
      tx.objectStore(STORE_BLOBS).get(id)
    )) as StoredBlobRecord | undefined;
    if (!rec?.blob) return null;
    return URL.createObjectURL(rec.blob);
  } finally {
    db.close();
  }
}

export async function removeOfflineVideo(id: string): Promise<void> {
  const db = await openOfflineDB();
  try {
    const tx = db.transaction([STORE_BLOBS, STORE_LOCAL_VIDEOS], 'readwrite');
    await Promise.all([
      txPromise(tx.objectStore(STORE_BLOBS).delete(id)),
      txPromise(tx.objectStore(STORE_LOCAL_VIDEOS).delete(id)),
    ]);
  } finally {
    db.close();
  }
}
