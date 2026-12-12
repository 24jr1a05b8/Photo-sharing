import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Decision, EventRow, MetaRow, Profile, ScannedRow, ThumbCacheRow } from '@/types';

export const DB_NAME = 'facedrop';
export const DB_VERSION = 1;

interface FaceDropDB extends DBSchema {
  profile: { key: string; value: Profile };
  events: {
    key: string;
    value: EventRow;
    indexes: { driveFolderId: string; lastScanAt: number };
  };
  scanned: {
    key: [string, string];
    value: ScannedRow;
    indexes: { eventId: string; status: string };
  };
  decisions: {
    key: [string, string];
    value: Decision;
    indexes: { eventId: string };
  };
  thumbCache: {
    key: string;
    value: ThumbCacheRow;
    indexes: { lastUsed: number };
  };
  meta: { key: string; value: MetaRow };
}

let dbPromise: Promise<IDBPDatabase<FaceDropDB>> | null = null;

/** All database access goes through this module. Do not use localStorage for biometric data. */
export function getDb() {
  dbPromise ??= openDB<FaceDropDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Add new versions as separate `if (oldVersion < n)` blocks in a migrations module (T1.2).
      db.createObjectStore('profile', { keyPath: 'id' });

      const events = db.createObjectStore('events', { keyPath: 'id' });
      events.createIndex('driveFolderId', 'driveFolderId', { unique: true });
      events.createIndex('lastScanAt', 'lastScanAt');

      const scanned = db.createObjectStore('scanned', { keyPath: ['eventId', 'fileId'] });
      scanned.createIndex('eventId', 'eventId');
      scanned.createIndex('status', 'status');

      const decisions = db.createObjectStore('decisions', { keyPath: ['eventId', 'fileId'] });
      decisions.createIndex('eventId', 'eventId');

      const thumbs = db.createObjectStore('thumbCache', { keyPath: 'fileId' });
      thumbs.createIndex('lastUsed', 'lastUsed');

      db.createObjectStore('meta', { keyPath: 'key' });
    },
  });
  return dbPromise;
}

// ---- profile ----
export async function getProfile() {
  return (await getDb()).get('profile', 'me');
}
export async function saveProfile(p: Profile) {
  await (await getDb()).put('profile', p);
}

// ---- events ----
export async function listEvents() {
  return (await getDb()).getAll('events');
}
export async function saveEvent(e: EventRow) {
  await (await getDb()).put('events', e);
}

// ---- scanned / decisions ----
export async function listScanned(eventId: string) {
  return (await getDb()).getAllFromIndex('scanned', 'eventId', eventId);
}
export async function saveScanned(rows: ScannedRow[]) {
  const db = await getDb();
  const tx = db.transaction('scanned', 'readwrite');
  await Promise.all([...rows.map((r) => tx.store.put(r)), tx.done]);
}
export async function saveDecision(d: Decision) {
  await (await getDb()).put('decisions', d);
}

// ---- privacy controls (FR-10) ----
/** Deletes the face profile, match results and decisions. Keeps events and the thumbnail cache. */
export async function deleteFaceData() {
  const db = await getDb();
  const tx = db.transaction(['profile', 'scanned', 'decisions'], 'readwrite');
  await Promise.all([
    tx.objectStore('profile').clear(),
    tx.objectStore('scanned').clear(),
    tx.objectStore('decisions').clear(),
    tx.done,
  ]);
}
export async function clearThumbCache() {
  await (await getDb()).clear('thumbCache');
}
