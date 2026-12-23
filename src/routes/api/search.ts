import { createFileRoute } from '@tanstack/react-router';
import { freshNotes, localEndpointAllowed, searchNotes, USERS } from '@/lib/lab';
export const Route = createFileRoute('/api/search')({ server: { handlers: {
  GET: ({ request }) => {
    if (!localEndpointAllowed(request, import.meta.env.DEV)) return Response.json({ error: 'LOCAL TRAINING ONLY — endpoint disabled' }, { status: 403 });
    const params = new URL(request.url).searchParams;
    const owner = USERS.find(u => u === params.get('owner'));
    // INTENTIONALLY UNSAFE: searchNotes concatenates the input into a FAKE query.
    return Response.json(searchNotes(freshNotes(), params.get('q') ?? '', owner), { headers: { 'Cache-Control': 'no-store' } });
  },
} } });
