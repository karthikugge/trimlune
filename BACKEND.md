# Portfolio messages

Use Node 24. Run `node server.mjs` and open http://127.0.0.1:7932/#contact. Test with `node --test server.test.mjs`. No external packages are required.

The server binds only to loopback. The owner page is at /inbox. Open the local file ~/.karthik-portfolio/inbox-key.txt privately and enter its contents in the owner page. Lock the inbox when done. Never commit the key, the database or a backup. Private messages and unpublished guestbook entries are removed after 90 days by hourly cleanup or at startup. Published entries remain until moderated. The public list contains the most recent 24 approved notes.

The local database is ~/.karthik-portfolio/messages.sqlite. Stop the server before backing up that directory. A software restart clears in-memory rate limits. Do not expose this preview directly to the internet. Public deployment needs HTTPS, abuse controls and a dedicated private administration flow.

## Optional Supabase connection

No hosted resources are created by this project. GitHub Pages shows the portfolio and a best-effort public GitHub activity summary without requiring a database. The visitor form is hidden until a working guestbook endpoint responds.

When your own public Edge Function is ready, set the portfolio-api meta content in index.html to its HTTPS URL ending in /functions/v1/your-function with no trailing slash. The local Node preview always uses its own API. A static preview uses the configured URL. Never put privileged keys in HTML. The browser contract is as follows.

- GET /guestbook returns a JSON array containing only name, body and created for approved guest entries. An empty array enables the form.
- POST /messages accepts JSON with kind, name, body, website (empty honeypot) and consent. Private messages require email. Guest messages require affirmative consent and no email. Return 201 with {"saved":true} on success or a 4xx response with {"error":"..."} on validation errors.
- Handle OPTIONS for JSON posts and allow the portfolio origin. Validate and rate-limit on the server. The anonymous endpoints must never return private messages or accept approval state. Enforce the same field lengths and retention as the local server.
- Keep records private with row-level security and restrict moderation to an authenticated owner. The local /inbox manages local messages only. It does not connect to Supabase. Configure hosted moderation separately before enabling public submissions.

Reference [Supabase function authentication](https://supabase.com/docs/guides/functions/auth-headers).
