# SBSNext

Static Next.js frontend (GitHub Pages) + Cloudflare Worker backend. $0/month hosting. One push deploys both.

## How it's wired

Single `deploy.yml` workflow runs on every push to `main`:

1. **Worker job** — builds and deploys the Cloudflare Worker (chat + contact endpoints), pushing `OPENAI_API_KEY` and `RESEND_API_KEY` from GitHub secrets into Cloudflare. Outputs the worker URL.
2. **Site job** — builds Next.js with `NEXT_PUBLIC_API_URL` set to the worker URL from step 1, deploys `out/` to GitHub Pages.

The site is always pinned to the latest worker URL — nothing to configure manually after setup.

## First-time setup

### 1. Cloudflare
- Sign up at https://dash.cloudflare.com/sign-up (free, no CC)
- **My Profile → API Tokens → Create Token** → "Edit Cloudflare Workers" template → copy token
- Note your **Account ID** (right sidebar of dashboard)

### 2. Resend
- Sign up at https://resend.com
- Generate an API key
- (Later) verify `sbsnext.com` as a sending domain so you can change `CONTACT_FROM` in [worker/wrangler.toml](worker/wrangler.toml) to `hello@sbsnext.com`

### 3. GitHub repo → Settings → Secrets and variables → Actions
Add these four **secrets**:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `OPENAI_API_KEY`
- `RESEND_API_KEY`

No variables needed — the workflow derives the API URL automatically.

### 4. GitHub → Settings → Pages
Source: **GitHub Actions**

### 5. Push
```bash
git push origin main
```
Watch the Actions tab. Worker deploys first, then the site builds with its URL baked in.

### 6. DNS cutover (Route 53)
Once the GH Pages deploy succeeds:
- `sbsnext.com` → A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- `www.sbsnext.com` → CNAME `acostmig.github.io`

Nameservers stay at AWS.

## When something breaks

- **Chat** tries OpenAI, then Cloudflare Workers AI (free daily allowance), then a fixed reply with contact details. It should never go silent.
- **What the chatbot knows** comes from `src/content` (same text as the site), miguel-acosta.com, and the resume linked there. The last two are refreshed daily with no deploy needed (`worker/src/profile.ts`); if that keeps failing for 7 days you get an alert, and the last good copy stays in use. Site text updates on deploy. Its behavior and how we solve common problems are in `worker/src/assistant/*.md`.
- **Saved chats** are in Cloudflare KV (`sbsnext-api-chat-log`), deleted 90 days after the last message. Keys are `chat:<visitor>:<conversation>`; the visitor part is a random browser id (`src/lib/visitor.ts`), used to list someone's earlier chats in the contact email. A summary is emailed on Mondays if anyone chatted (`worker/src/chat-log.ts`). If you change the 90 days, change it on the privacy page, under the chat box and in the assistant's instructions too.
- **Daily check** (cron in `worker/wrangler.toml`) tests the pages, both chat providers and email, and emails `CONTACT_TO` only if something fails.
- **On demand**: open `<worker-url>/health/deep`. Failure details are in the Cloudflare worker logs.
- **Each deploy** keeps the previous version's files (`scripts/keep-previous-assets.mjs`), so a visitor with an old page cached doesn't get a crash.
- **Every push** must pass lint, tests and a build before it deploys, then the live site is checked.
- If chat is on its backup, first check [OpenAI credits](https://platform.openai.com/settings/organization/billing/).

## Local dev

```bash
# frontend on http://localhost:4000
pnpm install
cp .env.local.example .env.local
pnpm dev

# worker on http://localhost:8787 — another terminal
cd worker
pnpm install
# create worker/.dev.vars with OPENAI_API_KEY, RESEND_API_KEY, DISABLE_EMAIL
pnpm dev
```

## Structure

```
.
├── .github/workflows/deploy.yml    # one-shot deploy (worker → site)
├── src/                            # Next.js app
├── public/
├── worker/                         # Cloudflare Worker
│   ├── src/
│   └── wrangler.toml
├── next.config.ts                  # output: "export", trailingSlash: true
└── package.json
```
