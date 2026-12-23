export const WARNING = 'INTENTIONALLY VULNERABLE — LOCAL TRAINING ONLY — DO NOT DEPLOY';
export const USERS = ['alice', 'bob', 'admin'] as const;
export type User = (typeof USERS)[number];
export type Note = { id: number; title: string; content: string; owner: User; category: string; date: string; private: boolean };
export const DEMO_TOKEN = 'toy-admin-123';
export const FLAG = 'FLAG{toy_admin_debug}';
export const SEED_NOTES: Note[] = [
  { id: 1, title: 'Welcome to your sandbox', content: '<p>A little notebook with a few intentional cracks. This is your space to explore, experiment, and learn.</p><p>Start with a search, open a note, or take a look at the Security Lab Hints. Everything here is made up — including the users.</p>', owner: 'alice', category: 'Getting started', date: 'Dec 18, 2026', private: false },
  { id: 2, title: 'My security learning checklist', content: '<p>Small steps, curious questions.</p><ul><li>Explore how the search query is assembled.</li><li>Try opening a note that belongs to another user.</li><li>Check where the session is stored.</li></ul>', owner: 'alice', category: 'Personal', date: 'Dec 19, 2026', private: true },
  { id: 3, title: 'A note with a little extra HTML', content: '<p>What happens when a notebook trusts its content?</p><b>XSS-DEMO</b><p>The bold text above is a harmless stored HTML payload. This content is deliberately rendered without sanitization.</p>', owner: 'bob', category: 'HTML demo', date: 'Dec 20, 2026', private: false },
  { id: 4, title: 'Weekend project ideas', content: '<p>Build a tiny app. Take it apart. Learn something new.</p><p>This is Bob’s private note. Should Alice be able to read it just by changing a number in the URL?</p>', owner: 'bob', category: 'Personal', date: 'Dec 21, 2026', private: true },
  { id: 5, title: 'Admin eyes only', content: `<p>Internal demo note. Not for other fake users.</p><p>Here is the entirely fictional training flag:</p><code>${FLAG}</code><p>No real secrets live in this notebook.</p>`, owner: 'admin', category: 'Restricted', date: 'Dec 22, 2026', private: true },
];
export function freshNotes(): Note[] { return SEED_NOTES.map(note => ({ ...note })); }
// INTENTIONALLY UNSAFE toy login: passwords are ignored. Never use this for real accounts.
export function fakeLogin(username: string, _password: string): User | null {
  return USERS.find(user => user === username.trim().toLowerCase()) ?? null;
}
// INTENTIONALLY UNSAFE: concatenated fake SQL, not a database or a SQL interpreter.
export function searchNotes(notes: Note[], query: string, owner?: User) {
  const sql = `SELECT * FROM notes WHERE ${owner ? `owner = '${owner}' AND ` : ''}title LIKE '%${query}%' OR content LIKE '%${query}%';`;
  const bypass = /\bor\s+(?:1\s*=\s*1|'[^']*'\s*=\s*'[^']*')/i.test(query);
  const term = query.toLowerCase();
  const matches = bypass ? notes : notes.filter(note => (!owner || note.owner === owner) && (note.title.toLowerCase().includes(term) || note.content.toLowerCase().includes(term)));
  return { notes: matches, sql, injected: bypass };
}
// INTENTIONALLY UNSAFE IDOR: caller ownership is never checked.
export function findNote(notes: Note[], id: number) { return notes.find(note => note.id === id); }
export function debugResult(token: string | null) {
  return token === DEMO_TOKEN ? { flag: FLAG, users: [...USERS], internalPath: '/srv/vulnbox/demo/notes.json', mode: 'fake-data-only' } : null;
}
export function verboseError(id: string) {
  return `NoteNotFoundError: No demo note with id ${id}\n    at findNote (/srv/vulnbox/demo/notes.ts:42:11)\n    at renderNote (/srv/vulnbox/routes/notes/[id].tsx:18:7)\n    at DemoRouter.handle (/srv/vulnbox/internal/router.ts:64:3)\n\nAll paths and stack frames above are fictional training data.`;
}
export function isLoopbackHost(hostname: string) { return ['localhost', '127.0.0.1', '[::1]', '::1'].includes(hostname); }
export function localEndpointAllowed(request: Request, development: boolean) {
  if (!development || !isLoopbackHost(new URL(request.url).hostname)) return false;
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return false;
  return request.headers.get('sec-fetch-site') !== 'cross-site';
}
export function metadata(title: string, description: string) { return { meta: [ { title: `${title} · VulnBox Notes` }, { name: 'description', content: description }, { name: 'robots', content: 'noindex, nofollow' }, { property: 'og:title', content: `${title} · VulnBox Notes` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' } ] }; }
