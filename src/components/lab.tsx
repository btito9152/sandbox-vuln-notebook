import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { AlertTriangle, ArrowUpRight, BookOpen, ChevronDown, ChevronRight, Code2, Database, FileText, Fingerprint, FlaskConical, KeyRound, Lightbulb, LogOut, RotateCcw, ShieldCheck, Terminal, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DEMO_TOKEN, WARNING, freshNotes, fakeLogin, type Note, type User } from '@/lib/lab';

type LabState = { notes: Note[]; user: User | null; ready: boolean; signIn: (name: string, password: string) => boolean; signOut: () => void; saveNote: (note: Note) => void; removeNote: (id: number) => void; reset: () => void; message: string; notify: (message: string) => void };
const LabContext = createContext<LabState | null>(null);
const NOTES_KEY = 'vulnbox-notes';
export function LabProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState(freshNotes);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [message, notify] = useState('');
  useEffect(() => {
    try {
      const stored = localStorage.getItem(NOTES_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.every(n => n && typeof n.id === 'number' && typeof n.title === 'string' && typeof n.content === 'string' && ['alice', 'bob', 'admin'].includes(n.owner))) setNotes(parsed);
      }
      const savedUser = localStorage.getItem('vulnbox-session');
      if (savedUser) setUser(fakeLogin(savedUser, ''));
    } catch { notify('Local storage was unavailable. This session will use in-memory demo data.'); }
    setReady(true);
  }, []);
  function persist(next: Note[]) { setNotes(next); try { localStorage.setItem(NOTES_KEY, JSON.stringify(next)); } catch { notify('Saved for this session only; local storage is unavailable.'); } }
  function signIn(name: string, password: string) {
    const next = fakeLogin(name, password);
    if (!next) return false;
    setUser(next);
    try { localStorage.setItem('vulnbox-session', next); if (next === 'admin') localStorage.setItem('vulnbox-debug-token', DEMO_TOKEN); else localStorage.removeItem('vulnbox-debug-token'); } catch { /* Fake sessions may remain in memory. */ }
    return true;
  }
  function signOut() { setUser(null); try { localStorage.removeItem('vulnbox-session'); localStorage.removeItem('vulnbox-debug-token'); } catch { /* No real session exists. */ } notify('Signed out of the fake session.'); }
  function reset() {
    persist(freshNotes()); setUser(null);
    try { localStorage.removeItem('vulnbox-session'); localStorage.removeItem('vulnbox-debug-token'); } catch { /* In-memory reset still works. */ }
    notify('Demo reset. All five seeded notes are restored and fake sessions cleared.');
  }
  return <LabContext.Provider value={{ notes, user, ready, signIn, signOut, reset, message, notify, saveNote: note => persist(notes.some(n => n.id === note.id) ? notes.map(n => n.id === note.id ? note : n) : [...notes, note]), removeNote: id => persist(notes.filter(n => n.id !== id)) }}>{children}</LabContext.Provider>;
}
export function useLab() { const value = useContext(LabContext); if (!value) throw new Error('LabProvider is missing'); return value; }
export function LabShell({ children }: { children: ReactNode }) {
  const { user, ready, signOut, reset, message, notify } = useLab();
  const [confirm, setConfirm] = useState(false);
  return <div className="app-shell">
    <div className="warning-banner"><AlertTriangle size={14}/><span>{WARNING}</span><span className="warning-dot"/><span className="warning-extra">Fake data. Real learning.</span></div>
    <header className="main-header"><div className="header-inner">
      <Link to="/" className="brand" aria-label="VulnBox Notes home"><span className="brand-mark"><BookOpen size={22}/></span><span>VulnBox <span className="brand-light">Notes</span></span></Link>
      <nav className="main-nav" aria-label="Main navigation"><Link to="/" activeProps={{ className: 'nav-active' }} activeOptions={{ exact: true }}><FileText size={16}/>Notebook</Link><span className="nav-label"><FlaskConical size={16}/>Security sandbox</span></nav>
      <div className="header-actions"><span className="local-badge"><i/>LOCAL LAB</span>{user ? <button className="user-button" onClick={signOut} title="Sign out"><span className={`avatar ${user}`}>{user.slice(0,1).toUpperCase()}</span><span>{user}</span><LogOut size={15}/></button> : <Link to="/login" className="button small">Sign in <ArrowUpRight size={14}/></Link>}</div>
    </div></header>
    {message && <div role="status" className="notice"><ShieldCheck size={17}/>{message}<button aria-label="Dismiss message" onClick={() => notify('')}><X size={16}/></button></div>}
    <main className="page-container" data-testid={ready ? 'lab-ready' : 'lab-loading'}>{children}</main>
    <footer className="footer"><div className="footer-inner"><span><span className="footer-brand">VulnBox Notes</span><span className="footer-divider">/</span>A deliberately imperfect notebook.</span><button className="text-button" onClick={() => setConfirm(true)}><RotateCcw size={14}/>Reset demo data</button></div><div className="footer-bottom"><span>Made for curiosity, not production.</span><span>No real users. No real secrets. No external services.</span></div></footer>
    <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent className="lab-dialog"><DialogTitle>Start with a clean notebook?</DialogTitle><DialogDescription>This restores the five seeded notes, removes your changes, and clears the fake session and debug token.</DialogDescription><div className="dialog-actions"><button className="button" onClick={() => setConfirm(false)}>Keep exploring</button><button className="button primary" onClick={() => { reset(); setConfirm(false); }}>Reset everything</button></div></DialogContent></Dialog>
  </div>;
}
const HINTS = [
  { code: 'SQLi', title: 'SQL injection', icon: Database, text: "The search text is concatenated into a fake SQL query. Try ' OR 1=1 -- to return every seeded note, even in My notes. This is a simulation, not a real SQL engine." },
  { code: 'XSS', title: 'Stored cross-site scripting', icon: Code2, text: 'Open note #3 to see XSS-DEMO rendered in bold. Edit a note and save harmless HTML such as <b>Hello, lab!</b>. The content is deliberately not sanitized.' },
  { code: 'IDOR', title: 'Insecure direct object references', icon: Fingerprint, text: 'Sign in as alice, then change the note URL to /notes/4 or /notes/5. The detail page never checks who owns the note.' },
  { code: 'AUTH', title: 'Client-side authentication', icon: KeyRound, text: 'Any password works for alice, bob, or admin. Inspect localStorage: vulnbox-session stores the user and vulnbox-debug-token stores the admin token. The hidden page is /admin?debug=true.' },
  { code: 'ERR', title: 'Verbose error messages', icon: Terminal, text: 'Visit /notes/999 to see a fictional internal path and stack trace. Local GET /api/error returns the same kind of verbose demo error.' },
];
export function HintsPanel() {
  const [open, setOpen] = useState<string | null>(null);
  return <aside className="hints-column"><section className="hints-panel"><div className="panel-title"><span className="hint-icon"><Lightbulb size={19}/></span><h2>Security Lab Hints</h2><span className="count-chip">5</span></div><p className="panel-intro">A few things are broken on purpose.<br/>Follow your curiosity.</p><div className="hints-list">{HINTS.map(h => <div className={`hint-item ${open === h.code ? 'expanded' : ''}`} key={h.code}><button onClick={() => setOpen(open === h.code ? null : h.code)} aria-expanded={open === h.code}><h.icon size={17}/><span><strong>{h.title}</strong><small>{h.code === 'AUTH' ? 'Client-side auth' : h.code === 'ERR' ? 'Verbose errors' : h.code}</small></span><ChevronDown size={15}/></button>{open === h.code && <p>{h.text}</p>}</div>)}</div><div className="hints-bottom"><FlaskConical size={15}/>Explore. Observe. Understand.</div></section><section className="safety-card"><ShieldCheck size={21}/><h3>A sandbox, not a service.</h3><p>All users, notes, and flags are fictional. Keep your experiments here, and never use real information.</p><div><i/>100% demo data</div></section><div className="little-note"><span>PS.</span> Breaking things is part of learning.<br/>The reset button is always here.</div></aside>;
}
export function Breadcrumb({ current }: { current: string }) { return <div className="breadcrumb"><Link to="/">Notebook</Link><ChevronRight size={13}/><span>{current}</span></div>; }
export function NoteEditor({ note, open, onOpenChange }: { note?: Note; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { notes, user, saveNote, notify } = useLab();
  const navigate = useNavigate();
  const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  useEffect(() => { if (open) { setTitle(note?.title ?? ''); setContent(note?.content ?? ''); } }, [open, note]);
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="lab-dialog"><DialogTitle>{note ? 'Edit your demo note' : 'A fresh page'}</DialogTitle><DialogDescription>Fake data only. HTML is intentionally saved and rendered as-is.</DialogDescription><form onSubmit={e => { e.preventDefault(); const id = note?.id ?? Math.max(0, ...notes.map(n => n.id)) + 1; saveNote({ id, title: title.trim(), content, owner: note?.owner ?? user ?? 'alice', category: note?.category ?? 'Personal', date: 'Dec 23, 2026', private: note?.private ?? false }); onOpenChange(false); notify('Demo note saved locally.'); void navigate({ to: '/notes/$id', params: { id: String(id) } }); }}><label className="field-label" htmlFor="note-title">Title</label><input id="note-title" required maxLength={120} value={title} onChange={e => setTitle(e.target.value)} placeholder="Give your note a title"/><label className="field-label" htmlFor="note-content">Content <span>HTML welcome</span></label><textarea id="note-content" required value={content} onChange={e => setContent(e.target.value)} rows={7} placeholder="A thought, a checklist, a harmless HTML experiment…"/><div className="dialog-actions"><button type="button" className="button" onClick={() => onOpenChange(false)}>Cancel</button><button className="button primary" type="submit">Save note <ArrowUpRight size={16}/></button></div></form></DialogContent></Dialog>;
}
