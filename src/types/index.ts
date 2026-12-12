/** Shared types. Schema is defined in docs/SPEC.md section 6. */

export type Tier = 'match' | 'maybe' | 'none';

export interface Profile {
  id: 'me';
  /** L2-normalized 512-d embeddings (one per accepted selfie). */
  templates: Float32Array[];
  /** Embedder name + version. A mismatch with the current embedder means re-enroll. */
  modelId: string;
  consentAt: number;
  createdAt: number;
}

export type EventStatus = 'idle' | 'scanning' | 'paused' | 'done' | 'error';

export interface EventRow {
  id: string;
  driveFolderId: string;
  title: string;
  addedAt: number;
  lastScanAt: number | null;
  totalFiles: number;
  status: EventStatus;
}

export type ScanStatus = 'pending' | 'done' | 'error';

export type FaceBox = [x: number, y: number, w: number, h: number];

export interface ScannedRow {
  eventId: string;
  fileId: string;
  name: string;
  /** md5Checksum, or modifiedTime when no checksum is available. */
  checksum: string | null;
  status: ScanStatus;
  tier: Tier;
  /** Best cosine score for this file. Only the user's best match is stored. */
  score: number | null;
  faceBox: FaceBox | null;
  error?: string;
}

export interface Decision {
  eventId: string;
  fileId: string;
  action: 'promote' | 'dismiss';
  at: number;
}

export interface ThumbCacheRow {
  fileId: string;
  blob: Blob;
  lastUsed: number;
}

export interface MetaRow {
  key: string;
  value: unknown;
}

export interface Thresholds {
  /** Score at or above this is a match. */
  high: number;
  /** Score at or above this (and below high) goes to the Maybe tab. */
  low: number;
}

export interface DriveImageFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  md5Checksum?: string;
  modifiedTime?: string;
  thumbnailLink?: string;
  imageMediaMetadata?: { width?: number; height?: number; rotation?: number };
}
