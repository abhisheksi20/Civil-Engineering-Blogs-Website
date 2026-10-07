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

Do **not** set fixed `PORT` in env — Render injects `PORT`; the API and Next read it.

### Alternative if `pnpm` is missing

```bash
npm install -g pnpm@12.8.1 && pnpm install --frozen-lockfile && ...
```

(Never run `corepack enable` on Render.)

---

## Blueprint

Use **`render.yaml`** at repo root: **New → Blueprint**, connect Git. It provisions Postgres + API + web with the commands above.

After deploy, set in the Render dashboard:

| Service | Variable | Value |
|---------|----------|--------|
| API | `WEB_ORIGIN` | `https://<civblogs-web>.onrender.com` |
| API | `API_ORIGIN` | `https://<civblogs-api>.onrender.com` |
| Web | `API_URL` | `https://<civblogs-api>.onrender.com` |

Redeploy API after `WEB_ORIGIN` is correct (CORS).

---

## Docker (optional)

`docker/Dockerfile.*` work locally and on Render **Docker** runtime; they use `corepack enable` **inside the container** (writable FS). If you use Docker on Render, do not paste the Node `corepack enable` build command into the service settings — leave Docker to the Dockerfile only.

---

## Smoke test

1. `GET https://<api>/health` → `{ "ok": true }`
2. Open web URL → home feed, register, sign in
