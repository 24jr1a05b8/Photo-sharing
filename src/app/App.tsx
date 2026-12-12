import { useState } from 'react';
import EnrollPage from '@/features/enroll/EnrollPage';
import EventsPage from '@/features/events/EventsPage';
import ResultsPage from '@/features/results/ResultsPage';

type Tab = 'enroll' | 'events' | 'results';

const TABS: { id: Tab; label: string }[] = [
  { id: 'enroll', label: 'My face' },
  { id: 'events', label: 'Events' },
  { id: 'results', label: 'Results' },
];

/** Minimal shell. Real navigation and visual design are task T2.x. Replace freely. */
export default function App() {
  const [tab, setTab] = useState<Tab>('events');

  return (
    <div className="mx-auto min-h-screen max-w-3xl p-4">
      <header className="mb-4">
        <h1 className="text-xl font-semibold">FaceDrop</h1>
        <p className="text-sm opacity-70">
          Find your photos in an event folder. Matching runs on your device.
        </p>
      </header>

      <nav className="mb-4 flex gap-2" aria-label="Main">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
            className={`rounded-md border px-3 py-1.5 text-sm ${tab === t.id ? 'font-semibold underline' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {tab === 'enroll' && <EnrollPage />}
        {tab === 'events' && <EventsPage />}
        {tab === 'results' && <ResultsPage />}
      </main>
    </div>
  );
}
