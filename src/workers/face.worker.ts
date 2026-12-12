import type { WorkerRequest, WorkerResponse } from '@/lib/face/protocol';

// All heavy work (decode, detect, embed, match) must run here, never on the main thread.
// TODO(T1.3): wire up lib/face/pipeline.ts. This is a stub that reports "not implemented".

// The app tsconfig uses the DOM lib, so type the worker scope minimally instead of using the WebWorker lib.
interface WorkerScope {
  postMessage(message: unknown): void;
  onmessage: ((e: MessageEvent<WorkerRequest>) => void) | null;
}
const ctx = self as unknown as WorkerScope;

function send(msg: WorkerResponse) {
  ctx.postMessage(msg);
}

ctx.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const req = e.data;
  switch (req.type) {
    case 'init':
      send({ type: 'error', message: 'Face worker not implemented yet (task T1.3).' });
      break;
    case 'embedSelfie':
    case 'processImage':
      send({ type: 'error', requestId: req.requestId, message: 'Not implemented (task T1.3).' });
      break;
  }
};
