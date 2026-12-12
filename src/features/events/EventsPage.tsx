import { useState } from 'react';
import { parseFolderId } from '@/lib/drive/parseLink';

/**
 * TODO(T1.5, T1.6, T2.1): validate the folder, list images, run the scan with progress,
 * persist saved events. Covers FR-02 to FR-04, FR-08, FR-09.
 */
export default function EventsPage() {
  const [link, setLink] = useState('');
  const folderId = link ? parseFolderId(link) : null;

  return (
    <section>
      <h2 className="mb-2 text-lg font-medium">Add an event</h2>
      <label htmlFor="link" className="mb-1 block text-sm">
        Google Drive folder link
      </label>
      <input
        id="link"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        placeholder="https://drive.google.com/drive/folders/..."
        className="w-full rounded-md border p-2 text-sm"
      />
      {link && (
        <p className="mt-2 text-sm" role="status">
          {folderId
            ? `Folder ID found: ${folderId}`
            : 'That does not look like a Drive folder link.'}
        </p>
      )}
      <p className="mt-4 text-sm opacity-70">Scanning is not built yet (tasks T1.5 and T1.6).</p>
    </section>
  );
}
