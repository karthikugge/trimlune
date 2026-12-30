# Portfolio messages

Use Node 24. Run `node server.mjs` and open http://127.0.0.1:7932/#contact. Test with `node --test server.test.mjs`. No external packages are required.

The server binds only to loopback. The local-only owner page is at /inbox. It does not include messages from Supabase. Open the local file ~/.karthik-portfolio/inbox-key.txt privately and enter its contents in the owner page. Lock the inbox when done. Never commit the key, the database or a backup. Private messages and unpublished guestbook entries are removed after 90 days by hourly cleanup or at startup. Published entries remain until moderated. The public list contains the most recent 24 approved notes.

The local database is ~/.karthik-portfolio/messages.sqlite. Stop the server before backing up that directory. A software restart clears in-memory rate limits. Do not expose this preview directly to the internet. Public deployment needs HTTPS, abuse controls and a dedicated private administration flow.

## Hosted portfolio

Apply the migration only in the designated portfolio project. Deploy the portfolio-contact Edge Function. The handler checks the public application key and allowed origin before processing anonymous messages. A publishable key identifies the application, not an administrator.

Configure portfolio-api and portfolio-public-key in index.html using the function URL and the public publishable key. Keep administrative credentials out of the client. The configured preview at http://127.0.0.1:7932/ connects to the hosted project. Set PORTFOLIO_LOCAL_ONLY=1 before starting the Node server for a separate local-only inbox. The contact form stays hidden if the guestbook is unavailable on first load.

## Reviewing messages

[Open the hosted portfolio database](https://supabase.com/dashboard/project/lwkbmgzsgvfphtbdgsny/editor)

Open ku_portfolio_notes in Supabase Table Editor. Restrict project membership to trusted people. New rows have state new. For a guest note, set state to published to make it visible or archived to hide it. Private entries cannot be published. Reply from your email client. No automatic email is sent.

The hosted database does not copy the local inbox or enforce its 90-day expiration. Review and remove old messages in Table Editor. The public list shows at most 24 approved notes. The function limits submissions, checks for duplicates and never returns email addresses.
