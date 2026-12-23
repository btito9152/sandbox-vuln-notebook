import { createFileRoute } from '@tanstack/react-router';
import { localEndpointAllowed, verboseError } from '@/lib/lab';
export const Route = createFileRoute('/api/error')({ server: { handlers: {
  GET: ({ request }) => {
    if (!localEndpointAllowed(request, import.meta.env.DEV)) return Response.json({ error: 'LOCAL TRAINING ONLY — endpoint disabled' }, { status: 403 });
    // Deliberate verbose toy error. Paths are fictional, never the host's real stack.
    return Response.json({ error: verboseError('999') }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  },
} } });
