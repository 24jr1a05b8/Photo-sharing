/**
 * Face pipeline: detect -> align -> embed. Runs inside the worker.
 *
 * TODO(T1.3): implement with ONNX Runtime Web after Phase 0 selects models (T0.3).
 * Do not guess model input sizes or output shapes. Read them from the chosen model files.
 */
import type { FaceBox } from '@/types';

export interface DetectedFace {
  box: FaceBox;
  landmarks: [number, number][]; // 5 points
  embedding: Float32Array; // L2-normalized
}

export async function loadModels(_baseUrl: string): Promise<void> {
  throw new Error('Not implemented: see task T1.3');
}

export async function detectAndEmbed(_bitmap: ImageBitmap): Promise<DetectedFace[]> {
  throw new Error('Not implemented: see task T1.3');
}
