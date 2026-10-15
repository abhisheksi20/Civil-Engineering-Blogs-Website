# Deploying CivBlogs on Render

## If the log still shows `corepack enable`

Render prints the **exact** command it runs, e.g.:

```text
==> Running build command 'corepack enable && corepack prepare ...'
```

That string comes from the **service’s Build Command in the Render dashboard**, not from your local files alone. Until that field changes, every deploy will fail the same way.

**Fix (manual Web Service — most common):**

1. Open [Render Dashboard](https://dashboard.render.com) → your **API** service (e.g. `civblogs-api`).
2. **Settings** → **Build & Deploy**.
3. **Build Command** — select all, delete, paste **one** of the blocks below (no `corepack`).
4. **Save Changes** → **Manual Deploy** → **Deploy latest commit**.
5. Open the new deploy log and confirm the first line is **not** `corepack enable`.

`render.yaml` in Git only applies if you created the stack with **Blueprint**. Services you added by hand **do not** pick up `render.yaml` automatically.

---

## Why `corepack enable` fails on Render

Render’s Node build image mounts **`/usr/bin` read-only**. The command:

```bash
corepack enable && corepack prepare pnpm@12.8.1 --activate && ...
```

fails with **`EROFS: read-only file system, unlink '/usr/bin/pnpm'`**.

### Fix (dashboard)

Remove **`corepack enable`** entirely. Root `package.json` already declares `"packageManager": "pnpm@12.8.1"` — Render installs pnpm for you.

**API — Build command** (copy exactly; nothing before `pnpm`):

```bash
pnpm install --frozen-lockfile && pnpm run render:build:api
```

Equivalent long form:

```bash
pnpm install --frozen-lockfile && pnpm --filter @civblogs/shared build && pnpm --filter @civblogs/api build
```

**API — Start command** (runs migrations on each boot; required on **free tier**, where pre-deploy is unavailable):

```bash
pnpm --filter @civblogs/api start:prod
```

`start:prod` runs `prisma migrate deploy` then starts the server. Do **not** run migrations in the build step — the build environment often has no `DATABASE_URL`.

**Web — Build command:**

```bash
pnpm install --frozen-lockfile && pnpm run render:build:web
```

**Web — Start command:**

```bash
pnpm --filter @civblogs/web start
```

On Render, build with **`SKIP_STANDALONE=1`** so the app uses normal `next start` (binds to Render’s `PORT`). Docker builds keep standalone output.

| Key | Value |
|-----|--------|
| `HOSTNAME` | `0.0.0.0` |

### 502 Bad Gateway on the web URL

Usually the Node process is **not listening** on Render’s `PORT` / `0.0.0.0`. Fix:

1. **Start:** `pnpm --filter @civblogs/web start` (not standalone `node …/server.js` unless you know that path works).
2. **Build:** prefix with `SKIP_STANDALONE=1` (see table above).
3. **Env:** `HOSTNAME=0.0.0.0`, `API_URL=https://your-api.onrender.com`.
4. **Logs:** Web service → **Logs** — look for crash right after “Starting…” or “Ready”.
5. **Free tier:** first request after idle can take ~50s; retry once.

Do **not** set fixed `PORT` in env — Render injects `PORT`; the API and Next read it.

### Alternative if `pnpm` is missing

```bash
npm install -g pnpm@12.8.1 && pnpm install --frozen-lockfile && ...
```

(Never run `corepack enable` on Render.)

---

## Recommended order (manual setup)

| Step | What | Why |
|------|------|-----|
| **1** | Postgres + connect Git | API needs `DATABASE_URL`. |
| **3** | Create **Web** service (below) | Gives you the public **web URL** for `WEB_ORIGIN`. |
| **4** | Create **API** service (build/start only; env below) | Gives you the public **API URL** for `API_ORIGIN` / `API_URL`. |
| **2** | Set **origins** on API + `API_URL` on web | API **will not start** until `WEB_ORIGIN` and `API_ORIGIN` are valid. |
| **5** | Redeploy API, then web | Migrations run on API boot (`start:prod`). |

You only need services **created** (with stable names) to know URLs — they do not have to be healthy before Step 2. Example: name the web service `civblogs-web` → `https://civblogs-web.onrender.com`.

---

## Step 3 — Deploy the Web service (Next.js)

Do this on the **same Git repo** as the API. **Root Directory** = repo root (not `apps/web`).

1. **Dashboard** → **New +** → **Web Service**.
2. Connect your **Git** provider and select the **CivBlogs** repository.
3. **Name:** e.g. `civblogs-web` (this becomes part of your URL).
4. **Region:** same as Postgres/API when possible.
5. **Branch:** `main` (or your default).
6. **Runtime:** **Node**.
7. **Instance type:** Free (if using free tier).

**Build & Deploy**

| Field | Value |
|-------|--------|
| **Root Directory** | *(leave empty — monorepo root)* |
| **Build Command** | `SKIP_STANDALONE=1 pnpm install --frozen-lockfile && SKIP_STANDALONE=1 pnpm run render:build:web` |
| **Start Command** | `pnpm --filter @civblogs/web start` |

If `render:build:web` is not in your deployed commit yet, use:

`pnpm install --frozen-lockfile && pnpm --filter @civblogs/shared build && pnpm --filter @civblogs/web build`

Do **not** use any command containing `corepack enable`.

**Environment (first deploy)**

| Key | Value |
|-----|--------|
| `NODE_ENV` | `production` |
| `API_URL` | Your API’s public URL, e.g. `https://civblogs-api.onrender.com` (set when the API service exists — same host you will use for `API_ORIGIN`) |

`NEXT_PUBLIC_API_URL` is optional for this app (browser uses same-origin `/api/*`). You can omit it or set it to the same as `API_URL`.

**Advanced**

- Do **not** set `PORT` — Render injects it; `next start` uses it automatically.
- First web deploy may succeed even if the API is still down; pages that fetch the API will error until Step 5.

**Create Web Service** → wait for build. Copy the **Web URL** from the service header (for Step 2 `WEB_ORIGIN`).

---

## Step 4 — Deploy the API service (Fastify)

1. **New +** → **Web Service** → same repo.
2. **Name:** e.g. `civblogs-api`.
3. **Runtime:** Node; same region as Postgres.

| Field | Value |
|-------|--------|
| **Build Command** | `pnpm install --frozen-lockfile && pnpm run render:build:api` |
| **Start Command** | `pnpm --filter @civblogs/api start:prod` |
| **Health Check Path** | `/health` |

**Environment (required before API will stay up)**

| Key | Source |
|-----|--------|
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `DATABASE_URL` | Render Postgres → **Connect** → **Internal Database URL** (or External if API is off-Render) |
| `SESSION_TTL_DAYS` | `14` |
| `WEB_ORIGIN` | **Step 2** — web URL from Step 3 |
| `API_ORIGIN` | **Step 2** — this service’s URL, e.g. `https://civblogs-api.onrender.com` |
| `CLOUDINARY_*` | Optional until you need image upload in the editor |
| `SMTP_KEY` | Brevo API key (`xkeysib-…`) used to send registration codes |
| `MAIL_FROM` | Verified Brevo sender, e.g. `civilblogs.mail@gmail.com` |
| `EMAIL_OTP_SECRET` | Random string, at least 16 characters. The API will not start in production without it. |

Link Postgres: API service → **Environment** → **Add from Database** → select your DB.

Copy the **API URL** for Step 2 (`API_ORIGIN`) and for web `API_URL`.

---

## Step 2 — Origins (fixes `WEB_ORIGIN` / `API_ORIGIN` validation)

The API **refuses to start** if `WEB_ORIGIN` is empty or `API_ORIGIN` is not a full URL (`https://…`).

**Where to find each URL on Render**

1. Dashboard → open the **API** web service.
2. At the top you see **URL** (or open the service → **Settings** → note the onrender.com hostname).  
   Example: `https://civblogs-api.onrender.com` — copy **including** `https://`, **no** trailing slash.
3. That value is **`API_ORIGIN`** on the **API** service.
4. Open your **Web** service the same way. Its URL is **`WEB_ORIGIN`** on the **API** service.  
   Example: `https://civblogs-web.onrender.com`

**Set environment variables**

| Service | Key | Value (examples) |
|---------|-----|------------------|
| **API** | `API_ORIGIN` | `https://civblogs-api.onrender.com` |
| **API** | `WEB_ORIGIN` | `https://civblogs-web.onrender.com` |
| **Web** | `API_URL` | Same as API’s `API_ORIGIN` |

You can set `WEB_ORIGIN` / `API_ORIGIN` as soon as both services exist — you do not need the web app to be healthy first; Render assigns the hostname when you create the service.

**Common mistakes**

- Leaving `WEB_ORIGIN` or `API_ORIGIN` blank (Blueprint marks them “sync: false” until you fill them in).
- Pasting placeholders literally, e.g. `https://<civblogs-api>.onrender.com`.
- Omitting `https://` (Zod rejects `civblogs-api.onrender.com` as “Invalid url”).
- Extra spaces or quotes in the dashboard value field.

After saving env vars on the API service, **Manual Deploy** the API again.

Redeploy API after `WEB_ORIGIN` is correct (CORS).

---

## Docker (optional)

`docker/Dockerfile.*` work locally and on Render **Docker** runtime; they use `corepack enable` **inside the container** (writable FS). If you use Docker on Render, do not paste the Node `corepack enable` build command into the service settings — leave Docker to the Dockerfile only.

---

## Smoke test

1. `GET https://<api>/health` → `{ "ok": true }`
2. Open web URL → home feed, register, sign in

---

## Keep services awake (free tier)

Render spins down web services after ~15 minutes without traffic. Use **external cron** so pings run even when both services are asleep.

| Method | Wakes cold API + web? | Cost | Private GitHub repo? |
|--------|------------------------|------|----------------------|
| **External cron** (cron-job.org, etc.) | Yes | Free tier available | Yes (no repo access needed) |
| **Render `type: cron` service** | Yes | ~$1/month minimum per cron job | Yes |
| **GitHub Actions schedule** | Yes | Plan limits on private repos | Awkward on free private |

---

### External cron — cron-job.org (recommended, free)

Works from the public internet; your repo stays **private**. Schedules use **UTC**.

1. Create a free account at [cron-job.org](https://cron-job.org/en/).
2. **Cronjobs → Create cronjob** — create **two** jobs (one per URL).

**Job 1 — API**

| Field | Value |
|-------|--------|
| Title | `CivBlogs API health` |
| URL | `https://<your-api-host>/health` (same host as `API_ORIGIN`, no trailing slash) |
| Schedule | Every **13** minutes (custom: `*/13 * * * *` if the UI supports cron syntax) |
| Request method | GET |
| Timeout | **120** seconds (cold starts on Render free tier can be slow) |

**Job 2 — Web**

| Field | Value |
|-------|--------|
| Title | `CivBlogs web home` |
| URL | `https://<your-web-host>/` (same host as `WEB_ORIGIN`) |
| Schedule | Every **13** minutes |
| Request method | GET |
| Timeout | **120** seconds |

3. Enable **email on failure** (optional) so you know if a cold start or deploy broke a URL.
4. Save both jobs, then use **Run now** on each once and confirm **200** in the execution history.
5. Replace `<your-api-host>` / `<your-web-host>` with the hostnames from Render (e.g. `civblogs-api.onrender.com` and `civblogs-web.onrender.com`).

**Why two jobs?** When both services are spun down, nothing inside your app runs. An external pinger must hit **API** and **web** separately.

**Alternatives:** [UptimeRobot](https://uptimerobot.com/) (free tier often 5-minute minimum), [Better Stack](https://betterstack.com/uptime), or any HTTP monitor with a 10–15 minute interval.

---

### External cron — Render Cron Job (paid)

1. In the [Render Dashboard](https://dashboard.render.com/) → **New +** → **Cron Job** (or add to `render.yaml` with `type: cron`).
2. **Schedule:** `*/13 * * * *` (UTC).
3. **Command** (native runtime, no repo change required):

   ```bash
   curl -fsS --max-time 120 "https://<your-api-host>/health" && curl -fsS --max-time 120 "https://<your-web-host>/"
   ```

4. Set no extra env if URLs are fixed; or use env vars `KEEPALIVE_API_URL` / `KEEPALIVE_WEB_URL` in the cron service and reference them in the command.
5. Expect a **minimum ~$1/month** charge per cron job service ([Render cron pricing](https://render.com/docs/cronjobs)).
