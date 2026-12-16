'use client';

import { useEffect, useState } from 'react';

type Notice = { id: string; title: string; text: string; href: string };

/** Content that exists only after JavaScript runs, for testing headless rendering. */
export function RenderedNotices() {
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/data/notices.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setNotices)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="mt-6">Notices could not be loaded. Refresh the page to try again.</p>;
  if (!notices) return <p className="mt-6 text-muted">Loading notices</p>;
  return (
    <ul className="mt-6 max-w-2xl">
      {notices.map((n) => (
        <li key={n.id} id={n.id} className="border-t border-line py-4">
          <h2 className="font-bold">{n.title}</h2>
          <p className="mt-1">{n.text}</p>
          <a href={n.href} className="text-river underline">Details for {n.title}</a>
        </li>
      ))}
    </ul>
  );
}
