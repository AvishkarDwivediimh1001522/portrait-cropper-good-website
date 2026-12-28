# Portrait Cropper

Crops any photo (HEIC, JPEG, PNG, WebP) to a 4:6 portrait JPEG under 1.90 MB.
Everything happens in the browser. No database, no accounts, no API keys.

Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Set up on Windows

1. Install **Node.js 22 LTS or newer** from https://nodejs.org (default options). Install **Google Chrome** if you do not have it.
2. Extract the zip into `C:\Users\91894\Desktop\WebDev`, so that this file is at
   `C:\Users\91894\Desktop\WebDev\portrait-cropper-calude\README.md`.
3. Open **Command Prompt** and run:

```bat
cd C:\Users\91894\Desktop\WebDev\portrait-cropper-calude
node -v
npm ci
npm run dev
```

4. Open http://localhost:3000. Press `Ctrl + C` in Command Prompt to stop.

## Test it

By hand:
- Try a landscape photo, a square one, a transparent PNG and an iPhone `.heic` held sideways.
- Check each download is upright, 4:6 and under 2 MB.
- Press `F12`, then `Ctrl + Shift + M`, to check phone sizes and the menu.

Automatically (stop `npm run dev` first):

```bat
npm run lint
npm test
npm run build
npm run test:e2e
```

`test:e2e` needs the build and your installed Chrome. It uses the sample photos in `tests/fixtures`.

## Test on your phone (same Wi-Fi)

```bat
npm run build
npm start -- -H 0.0.0.0
```

Run `ipconfig`, note the **IPv4 Address**, and open `http://THAT-ADDRESS:3000` on the phone.
If Windows asks, allow Node.js on private networks. "Copy email" does not work over plain `http`; it will on the live site.

## Deploy free (GitHub + Vercel)

Create an empty repository on GitHub, then:

```bat
git init -b main
git add .
git commit -m "Portrait cropper"
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
git push -u origin main
```

On https://vercel.com, sign in with GitHub, choose **New Project**, import the repository and press **Deploy**.
Each later `git push` redeploys. Vercel's free Hobby plan is for personal, non-commercial use.

## Project map

| Path | What it does |
|---|---|
| `lib/detect.ts` | Recognises the file type from its first bytes |
| `lib/geometry.ts` | Centre crop, output size, quality steps |
| `lib/render.ts`, `lib/render.worker.ts` | Draws and compresses, off the main thread |
| `lib/process.ts` | HEIC decoding, timeout, fallbacks |
| `lib/usePhotos.tsx` | Queue, remove and undo |
| `app/` | Pages, components, health routes |
| `tests/` | Unit and browser tests |

## Differences from the cropper instructions

- `heic-to` is added as a backup for HEIC files that `heic2any` cannot read.
- Several photos can be processed at once, with a session list.

## Production readiness: all 32 items

| # | Item | Status | Where / why |
|---|---|---|---|
| 01 | Redis caching | Not needed | No data to cache |
| 02 | Search debouncing | Done (300 ms) | `Results.tsx`; search appears after 5 photos |
| 03 | Lazy loading | Done | `Results.tsx` |
| 04 | WebP assets | Not needed | No bitmap assets. Output is JPEG, as required |
| 05 | Pagination | Done | `Results.tsx`, 5 per page |
| 06 | N+1 queries | Not needed | No database |
| 07 | Brotli / Gzip | Host | Vercel compresses; `npm start` uses gzip |
| 08 | Skeletons | Done | `Results.tsx`, `globals.css` |
| 09 | Optimistic UI | Done | Remove with Undo, `usePhotos.tsx` |
| 10 | Layout shift | Done | Fixed 2:3 frames |
| 11 | Responsive | Done | Checked at 375, 820 and 1280 px wide |
| 12 | Empty states | Done | `Results.tsx` |
| 13 | Page transitions | Done | `app/template.tsx` |
| 14 | Argon2id | Not needed | No passwords |
| 15 | Server-side keys | Met | No keys exist |
| 16 | RBAC | Not needed | No accounts |
| 17 | SQL injection | Not needed | No SQL. Files are type and size checked |
| 18 | Rate limiting | Not done | No login, search or write endpoints; needs Redis |
| 19 | Secure cookies | Not needed | No cookies. Security headers in `next.config.ts` |
| 20 | Horizontal scaling | Met | Nothing stored on the server |
| 21 | Background queue | Adapted | In-browser queue and Web Worker |
| 22 | Stateless servers | Met | No server state |
| 23 | Load balancing | Partial | `/api/health`, `/api/ready`; Vercel balances |
| 24 | Circuit breakers | Not needed | No external services |
| 25 | Idempotency keys | Not needed | No payments or writes |
| 26 | Backups | Not needed | No data; keep code on GitHub |
| 27 | Structured logging | Adapted | `lib/logger.ts`, browser console only |
| 28 | OpenTelemetry | Not done | No database or external calls to trace |
| 29 | Timeouts | Adapted | 90 s processing limit |
| 30 | Integration tests | Done | `tests/` (no auth or payment flows exist) |
| 31 | Auto-rollback | Partial | A failed build is not published. Roll back a bad release by hand in Vercel. `ci.yml` reports test failures but does not block Vercel |
| 32 | P95 latency | Not done | The work runs on the visitor's device, not the server |

Created by @avishkardwivedi, work.avishkardwivedi17062004@gmail.com
