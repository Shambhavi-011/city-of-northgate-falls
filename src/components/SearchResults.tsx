'use client';

import { useEffect, useMemo, useState } from 'react';

type Doc = { path: string; title: string; description: string; section: string; text: string };

const MAX_RESULTS = 50;
const fieldClass = 'mt-1 block w-full rounded border border-muted bg-white px-3 py-2.5 text-base font-normal';

const label = (section: string) => {
  const words = section.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function score(doc: Doc, terms: string[]): number {
  let total = 0;
  for (const term of terms) {
    if (doc.title.toLowerCase().includes(term)) total += 10;
    else if (doc.description.toLowerCase().includes(term)) total += 3;
    else if (doc.text.includes(term)) total += 1;
    else return 0;
  }
  return total;
}

export function SearchResults() {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [section, setSection] = useState('');

  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get('q') ?? '');
    fetch('/search-index.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setDocs)
      .catch(() => setFailed(true));
  }, []);

  const sections = useMemo(() => [...new Set(docs?.map((d) => d.section))].sort(), [docs]);
  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!docs || !terms.length) return [];
    return docs
      .filter((d) => !section || d.section === section)
      .map((doc) => ({ doc, score: score(doc, terms) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.doc);
  }, [docs, query, section]);

  let status: string;
  if (failed) status = 'Search could not be loaded. Refresh the page to try again.';
  else if (!docs) status = 'Loading search';
  else if (!query.trim()) status = 'Enter a word to search services, news, events and meetings.';
  else if (!results.length) status = 'No results. Try fewer or different words.';
  else if (results.length > MAX_RESULTS) status = `${results.length} results, showing the first ${MAX_RESULTS}`;
  else status = `${results.length} ${results.length === 1 ? 'result' : 'results'}`;

  return (
    <div className="max-w-3xl">
      <div className="mt-6 flex flex-wrap gap-4">
        <label className="min-w-60 flex-1 text-sm font-semibold">
          Search for
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Section
          <select value={section} onChange={(e) => setSection(e.target.value)} className={fieldClass}>
            <option value="">All sections</option>
            {sections.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="mt-6 text-muted">{status}</p>
      <ul className="mt-4">
        {results.slice(0, MAX_RESULTS).map((r) => (
          <li key={r.path} className="border-t border-line py-5">
            <h2 className="text-lg font-bold"><a href={r.path} className="link">{r.title}</a></h2>
            <p className="text-sm text-muted">{label(r.section)}</p>
            <p className="mt-1">{r.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
