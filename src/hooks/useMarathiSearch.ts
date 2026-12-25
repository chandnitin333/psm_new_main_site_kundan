import { useEffect, useState } from 'react';

/*
  Dropdown search that understands Roman (English) typing for Marathi options.
  Typing "malmatta" fetches its Marathi forms from Google Input Tools (the same
  service MarathiInput uses) — e.g. मालमत्ता, मलमत्ता … — and an option matches if
  its label contains the typed text OR any of those Marathi forms. Nothing has to
  be picked; the list just filters. Typing directly in Marathi works as before.
*/

const cache = new Map<string, string[]>();
const hasLatin = (s: string) => /[a-z]/i.test(s);

export function useMarathiSearch(query: string): (label: string) => boolean {
  const q = query.trim();
  const [variants, setVariants] = useState<string[]>([]);

  useEffect(() => {
    if (!q || !hasLatin(q)) { setVariants([]); return; }
    const key = q.toLowerCase();
    const hit = cache.get(key);
    if (hit) { setVariants(hit); return; }

    let cancelled = false;
    const timer = setTimeout(() => {
      const url =
        'https://inputtools.google.com/request?itc=mr-t-i0-und&num=8&cp=0&cs=1&ie=utf-8&oe=utf-8&text=' +
        encodeURIComponent(q);
      fetch(url)
        .then((r) => r.json())
        .then((data) => {
          const list: string[] =
            Array.isArray(data) && data[0] === 'SUCCESS' && Array.isArray(data[1]?.[0]?.[1]) ? data[1][0][1] : [];
          cache.set(key, list);
          if (!cancelled) setVariants(list);
        })
        .catch(() => { if (!cancelled) setVariants([]); });
    }, 200);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q]);

  return (label: string) => {
    if (!q) return true;
    const l = String(label ?? '');
    if (l.toLowerCase().includes(q.toLowerCase())) return true;
    return variants.some((v) => v && l.includes(v));
  };
}
