import type { FaceBox } from '@/types';

/** Messages between the main thread and the face worker. Keep this the single source of truth. */
export type WorkerRequest =
  | { type: 'init'; modelBaseUrl: string }
  | { type: 'embedSelfie'; requestId: string; bitmap: ImageBitmap }
  | { type: 'processImage'; requestId: string; fileId: string; bitmap: ImageBitmap };

export type WorkerResponse =
  | { type: 'ready' }
  | {
      type: 'selfieResult';
      requestId: string;
      ok: true;
      embedding: Float32Array;
      quality: SelfieQuality;
    }
  | { type: 'selfieResult'; requestId: string; ok: false; reason: SelfieRejectReason }
  | {
      type: 'imageResult';
      requestId: string;
      fileId: string;
      /** Best score against the profile and its box, or null if no face was found. */
      best: { score: number; box: FaceBox } | null;
    }
  | { type: 'error'; requestId?: string; message: string };

export interface SelfieQuality {
  faceSizePx: number;
  sharpness: number;
}

export type SelfieRejectReason = 'no_face' | 'multiple_faces' | 'too_small' | 'too_blurry';
