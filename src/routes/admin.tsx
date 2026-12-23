import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { AlertTriangle, Terminal, KeyRound } from 'lucide-react';
import { Breadcrumb } from '@/components/lab';
import { DEMO_TOKEN, debugResult, isLoopbackHost, metadata } from '@/lib/lab';
export const Route = createFileRoute('/admin')({ validateSearch: (s: Record<string, unknown>): { debug?: boolean } => s['debug'] === true || s['debug'] === 'true' ? { debug: true } : {}, head: () => metadata('Hidden debug console', 'A fake client-side admin gate for local authorized training only.'), component: Admin });
function Admin() {
  const { debug } = Route.useSearch(); const [allowed, setAllowed] = useState(false); const [checked, setChecked] = useState(false); const [token, setToken] = useState(''); const [output, setOutput] = useState('');
  useEffect(() => { try { setAllowed(debug === true && localStorage.getItem('vulnbox-debug-token') === DEMO_TOKEN); } catch { setAllowed(false); } setChecked(true); }, [debug]);
  async function requestDebug() {
    try {
      if (!isLoopbackHost(window.location.hostname)) { setOutput('Local endpoint disabled in hosted preview. Run locally to send X-Debug-Token.'); return; }
      const response = await fetch('/api/debug', { headers: { 'X-Debug-Token': token } });
      setOutput(JSON.stringify(await response.json(), null, 2));
    } catch { setOutput('The local debug endpoint is unavailable.'); }
  }
  return <><Breadcrumb current="Hidden debug console"/><section className="admin-card"><div className="eyebrow"><span/>HIDDEN IN PLAIN SIGHT</div><Terminal size={32}/><h1>Behind the notebook.</h1><p>A deliberately weak, client-side-only gate. This is not authorization.</p>{!checked ? <p>Checking the fake browser token…</p> : !allowed ? <div className="admin-blocked"><KeyRound size={22}/><h2>Fake admin access required</h2><p>Add <code>?debug=true</code> and the fake <code>vulnbox-debug-token</code> in localStorage. The Security Lab Hints have a clue.</p></div> : <><div className="admin-unlocked"><AlertTriangle size={18}/>Client-side gate passed. All results below are fictional.</div><pre>{JSON.stringify(debugResult(DEMO_TOKEN), null, 2)}</pre><h2>Try the local server gate</h2><p>GET <code>/api/debug</code> checks only the toy <code>X-Debug-Token</code> header.</p><form onSubmit={e => { e.preventDefault(); void requestDebug(); }}><label className="field-label" htmlFor="debug-token">X-Debug-Token</label><input id="debug-token" value={token} onChange={e => setToken(e.target.value)} placeholder="Enter the toy token"/><button className="button primary" type="submit">Request debug data</button></form>{output && <pre role="status">{output}</pre>}</>}</section></>;
}
