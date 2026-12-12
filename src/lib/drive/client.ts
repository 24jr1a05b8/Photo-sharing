import type { DriveImageFile } from '@/types';
import { DriveHttpError, withBackoff } from './backoff';

const API = 'https://www.googleapis.com/drive/v3/files';
const FOLDER_MIME = 'application/vnd.google-apps.folder';
const FILE_FIELDS =
  'id,name,mimeType,size,md5Checksum,modifiedTime,thumbnailLink,imageMediaMetadata(width,height,rotation)';

/**
 * Drive client for PUBLIC folders using an API key.
 * ASSUMPTION: query parameters below match Drive API v3 docs but have NOT been verified against a
 * live folder yet. Verify in Phase 0 / task T1.5, including thumbnailLink behavior for public files.
 * Restricted folders (OAuth) are Priority 2.
 */
export function getApiKey(): string {
  const key = import.meta.env.VITE_DRIVE_API_KEY as string | undefined;
  if (!key) throw new Error('Missing VITE_DRIVE_API_KEY. Copy .env.example to .env.local.');
  return key;
}

async function getJson<T>(url: string): Promise<T> {
  return withBackoff(async () => {
    const res = await fetch(url);
    if (!res.ok) throw new DriveHttpError(res.status, `Drive request failed: ${res.status}`);
    return (await res.json()) as T;
  });
}

interface ListResponse {
  nextPageToken?: string;
  files: (DriveImageFile & { mimeType: string })[];
}

async function listChildren(folderId: string, apiKey: string) {
  const files: ListResponse['files'] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields: `nextPageToken,files(${FILE_FIELDS})`,
      pageSize: '1000',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      key: apiKey,
    });
    if (pageToken) params.set('pageToken', pageToken);
    const page = await getJson<ListResponse>(`${API}?${params}`);
    files.push(...page.files);
    pageToken = page.nextPageToken;
  } while (pageToken);
  return files;
}

export async function getFolderName(folderId: string, apiKey = getApiKey()): Promise<string> {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType',
    supportsAllDrives: 'true',
    key: apiKey,
  });
  const meta = await getJson<{ name: string; mimeType: string }>(`${API}/${folderId}?${params}`);
  if (meta.mimeType !== FOLDER_MIME) throw new Error('That link is not a folder.');
  return meta.name;
}

/** List every image in a folder and its subfolders. */
export async function listImagesRecursive(
  rootFolderId: string,
  opts: { apiKey?: string; onProgress?: (count: number) => void; signal?: AbortSignal } = {},
): Promise<DriveImageFile[]> {
  const apiKey = opts.apiKey ?? getApiKey();
  const images: DriveImageFile[] = [];
  const seen = new Set<string>();
  const queue: string[] = [rootFolderId];

  while (queue.length > 0) {
    if (opts.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const id = queue.shift() as string;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const f of await listChildren(id, apiKey)) {
      if (f.mimeType === FOLDER_MIME) queue.push(f.id);
      else if (f.mimeType.startsWith('image/')) images.push(f);
    }
    opts.onProgress?.(images.length);
  }
  return images;
}
