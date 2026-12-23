import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Braces, ChevronRight, FileText, FlaskConical, LockKeyhole, Plus, Search, SlidersHorizontal, Users, X } from 'lucide-react';
import { HintsPanel, NoteEditor, useLab } from '@/components/lab';
import { metadata, searchNotes } from '@/lib/lab';

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>): { q?: string; view?: string } => ({ ...(typeof s['q'] === 'string' && s['q'] ? { q: s['q'] } : {}), ...(typeof s['view'] === 'string' ? { view: s['view'] } : {}) }),
  head: () => metadata('Notebook', 'An intentionally vulnerable, fake-data-only notebook for local authorized security practice.'),
  component: Notebook,
});
function Notebook() {
  const { notes, user } = useLab(); const { q = '', view = 'all' } = Route.useSearch(); const navigate = Route.useNavigate();
  const [draft, setDraft] = useState(q); const [editor, setEditor] = useState(false); const [queryOpen, setQueryOpen] = useState(false);
  const result = searchNotes(notes, q, view === 'mine' ? user ?? 'alice' : undefined);
  const mine = notes.filter(n => n.owner === (user ?? 'alice')).length;
  return <>
    <div className="eyebrow"><span/>YOUR LOCAL SECURITY PLAYGROUND</div>
    <section className="page-heading"><div><h1>A small notebook.<br/><span>A big attack surface.</span></h1><p>Write a note. Follow a clue. Find the cracks.<br className="mobile-break"/> A safe space to learn how vulnerabilities work.</p></div><span className="heading-stamp"><FlaskConical size={21}/><span>BREAK THINGS.<br/>LEARN THINGS.</span></span></section>
    <div className="stats-strip"><div><span className="stat-icon"><FileText size={18}/></span><strong>{notes.length.toString().padStart(2,'0')}</strong><span>Demo notes</span></div><div><span className="stat-icon"><Users size={18}/></span><strong>03</strong><span>Fake users</span></div><div><span className="stat-icon"><Braces size={19}/></span><strong>05</strong><span>Intentional vulnerabilities</span><span className="toy-chip">TOY EXAMPLES ONLY</span></div></div>
    <div className="workspace-grid"><section className="notebook-section"><div className="section-heading"><div><h2>The notebook<span className="tiny-dot"/></h2><p>Nothing sensitive. Everything worth exploring.</p></div><button className="button primary" onClick={() => setEditor(true)}><Plus size={16}/>New note</button></div>
      <form className="search-bar" onSubmit={e => { e.preventDefault(); void navigate({ search: { ...(draft ? { q: draft } : {}), view } }); }}><Search size={18}/><input aria-label="Search notes" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Search for a note, or try something unexpected…"/>{draft && <button type="button" aria-label="Clear search" className="icon-button" onClick={() => { setDraft(''); void navigate({ search: { view } }); }}><X size={15}/></button>}<button className="search-submit" type="submit">Search <ArrowRight size={15}/></button></form>
      <div className="notebook-toolbar"><div className="note-tabs" role="group" aria-label="Note filters"><button className={view !== 'mine' ? 'active' : ''} onClick={() => void navigate({ search: { ...(q ? { q } : {}), view: 'all' } })}>All notes <span>{notes.length}</span></button><button className={view === 'mine' ? 'active' : ''} onClick={() => void navigate({ search: { ...(q ? { q } : {}), view: 'mine' } })}>My notes <span>{mine}</span></button></div><span className="sort-label"><SlidersHorizontal size={14}/>Seed order</span></div>
      {q && <div className="search-result-label" role="status">{result.notes.length} results for <strong>{q}</strong>{result.injected && <span className="tag orange">SQLi simulation triggered</span>}</div>}
      <div className="note-list">{result.notes.map(note => <Link key={note.id} to="/notes/$id" params={{ id: String(note.id) }} className="note-card"><span className={`note-icon ${note.owner === 'admin' ? 'restricted' : note.category === 'HTML demo' ? 'html' : ''}`}>{note.owner === 'admin' ? <LockKeyhole size={19}/> : note.category === 'HTML demo' ? <Braces size={20}/> : <FileText size={19}/>}</span><div className="note-summary"><div className="note-title-row"><h3>{note.title}</h3>{note.private && <LockKeyhole size={12} aria-label="Private note"/>}</div><p>{note.content.replace(/<[^>]*>/g, '').slice(0,110)}</p><div className="note-meta"><span className={`owner-dot ${note.owner}`}/><span>{note.owner}</span><span className="meta-dot">·</span><span>{note.date}</span><span className={`tag ${note.owner === 'admin' ? 'orange' : ''}`}>{note.category}</span></div></div><span className="note-number">#{note.id.toString().padStart(2,'0')}</span><ChevronRight className="note-arrow" size={17}/></Link>)}{!result.notes.length && <div className="empty-state"><Search size={28}/><h3>No notes on this page.</h3><p>Try another search, or switch back to All notes.</p></div>}</div>
      <div className="list-footer"><span>{result.notes.length} {result.notes.length === 1 ? 'note' : 'notes'} · all data is fictional</span><button className="text-button" onClick={() => setQueryOpen(!queryOpen)} aria-expanded={queryOpen}><Braces size={14}/>{queryOpen ? 'Hide' : 'Inspect'} query <ChevronRight size={13}/></button></div>{queryOpen && <div className="query-panel"><div><i/>SIMULATED QUERY · INTENTIONALLY UNSAFE</div><pre>{result.sql}</pre><p>Text is concatenated, never executed. The toy SQLi pattern bypasses the fake owner filter.</p></div>}
      {!user && <div className="session-callout"><span className="avatar alice">a</span><div><strong>Your notebook. Someone else’s notes?</strong><p>Choose a fake user and see what changes. Any password works.</p></div><Link to="/login" className="text-button">Try a session <ArrowUpRight size={16}/></Link></div>}
    </section><HintsPanel/></div><NoteEditor open={editor} onOpenChange={setEditor}/>
  </>;
}
