const ID = '[A-Za-z0-9_-]{10,}';

/**
 * Extract a Google Drive folder ID from a pasted link or a bare ID.
 * Returns null when nothing usable is found.
 */
export function parseFolderId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;

  const folders = s.match(new RegExp(`/folders/(${ID})`));
  if (folders?.[1]) return folders[1];

  const idParam = s.match(new RegExp(`[?&]id=(${ID})`));
  if (idParam?.[1]) return idParam[1];

  if (new RegExp(`^${ID}$`).test(s)) return s;
  return null;
}
