# VulnBox Notes

**INTENTIONALLY VULNERABLE — LOCAL TRAINING ONLY — DO NOT DEPLOY**

A deliberately insecure toy notebook for authorized security practice on your own computer. All users, notes, tokens, flags, paths, and stack traces are fictional. Do not enter real information. There is no real authentication, database, analytics, telemetry, third-party API, or app-owned external network integration.

## Run on your computer

Requires Bun and a current Node.js runtime. Installing dependencies needs internet access; the running lab does not use external services.

```sh
bun install
bun run dev --host 127.0.0.1 --port 8080
```

Open `http://127.0.0.1:8080`. Keep the server bound to loopback. Do not expose it through a tunnel, LAN binding, reverse proxy, or public host. Do not deploy this app. The production server entry refuses to run the lab, and all toy endpoints also require development mode and a loopback hostname. A Lovable editor preview may display the fake UI, but the toy endpoints refuse non-loopback requests.

## Use the lab

- `/` — all seeded demo notes, My notes, search, query inspection, and new notes.
- `/login` — choose **alice**, **bob**, or **admin**. Any password, including an empty one, works. The password is ignored and never saved.
- `/notes/1` through `/notes/5` — note detail by ID, with no ownership check. Note 3 contains `<b>XSS-DEMO</b>`. The private admin note is number 5.
- `/notes/999` — deliberately verbose fictional error.
- `/admin?debug=true` — hidden client-only gate. Sign in as admin, or set `localStorage.setItem('vulnbox-debug-token', 'toy-admin-123')` in your browser’s console, then reload the page.
- **Reset demo data** in the footer restores all five original notes, removes added notes and edits, and clears the fake session and debug token. Only this app’s namespaced browser data is touched.

## Toy vulnerabilities

1. **SQLi simulation:** search input is concatenated into a visible fake query. In My notes, searching for `' OR 1=1 --` returns all notes. No SQL is executed, no database exists, and only simple educational tautology patterns are recognized.
2. **Stored XSS:** note content is intentionally rendered using `dangerouslySetInnerHTML` without sanitization. New notes and edits persist locally. Use harmless HTML only. Content Security Policy blocks external resource requests, but is not a sanitization layer. React does not execute inserted `<script>` tags; the seeded bold HTML demonstrates trusted markup, not a script exploit.
3. **IDOR:** direct note detail, edit, and delete operations never check ownership. Try signing in as alice and visiting `/notes/4` or `/notes/5`.
4. **Client-side auth:** the fake session is `vulnbox-session` in localStorage. The hidden admin page trusts `vulnbox-debug-token`. There are no real accounts or credentials.
5. **Toy server debug gate:** `/api/debug` accepts only `X-Debug-Token: toy-admin-123` and returns `FLAG{toy_admin_debug}`. This is a public, fictional training token, not a secret.
6. **Verbose errors:** deliberately fictional internal paths and stack frames appear in missing-note UI and `/api/error`. Real host errors are not intentionally disclosed.

## Local HTTP exercises

These endpoints have no outbound calls. They reject hosted/non-loopback requests, production execution, cross-origin browser requests, and cross-site fetches. Do not regard those checks as protection for deployment; loopback binding is the intended boundary.

```sh
curl 'http://127.0.0.1:8080/api/search?q=welcome'
curl --get --data-urlencode "q=' OR 1=1 --" --data-urlencode 'owner=alice' http://127.0.0.1:8080/api/search
curl -H 'X-Debug-Token: toy-admin-123' http://127.0.0.1:8080/api/debug
curl http://127.0.0.1:8080/api/error
```

The search endpoint operates on immutable fake seeds; the notebook search operates on your locally edited demo data, using the same simulation function. No server data persists. Fake notes and sessions persist only in this origin’s browser storage until reset.

## Verify

```sh
bun run test --maxWorkers=2
```

The tests cover seeded users, ignored passwords, query simulation, cross-owner access, toy tokens, resets, fictional errors, and local endpoint restrictions. The application uses TanStack Start, React, TypeScript, Tailwind, and bundled icons. Fonts, images, and resources are local. Editor-provided preview instrumentation is controlled by the editor, not this application; use the loopback local run for training without the hosted editor.
