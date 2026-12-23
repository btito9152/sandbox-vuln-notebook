import { createFileRoute } from '@tanstack/react-router';
import { debugResult, localEndpointAllowed } from '@/lib/lab';
export const Route = createFileRoute('/api/debug')({ server: { handlers: {
  GET: ({ request }) => {
    if (!localEndpointAllowed(request, import.meta.env.DEV)) return Response.json({ error: 'LOCAL TRAINING ONLY — endpoint disabled' }, { status: 403 });
    // INTENTIONALLY UNSAFE toy header gate. This is not real authentication.
    const data = debugResult(request.headers.get('X-Debug-Token'));
    return Response.json(data ?? { error: 'Invalid toy debug token', internalPath: '/srv/vulnbox/demo/debug.ts:12' }, { status: data ? 200 : 401, headers: { 'Cache-Control': 'no-store' } });
  },
} } });
