# splitItto

splitItto turns a restaurant receipt into an item-by-item split. People can claim their own items, move shared dishes into Common, and see an exact reconciliation in integer paise before saving a split.

## Architecture

### Application structure

```text
src/
  app/
    api/                 Next.js route handlers (DTO validation at the edge)
    layout.tsx           Global metadata and styles
    page.tsx             Guided capture → verify → assign → summary flow
  features/
    assignment/          Assignment state, allocation view, drag/drop board
    ocr/                 Gemini receipt reader (user's OAuth token), response parser
    receipt/              Receipt state and persistence
    ui/                   UI preferences
  components/
    ui/                   Source-owned shadcn-compatible UI primitives
  lib/
    env.ts                Server environment validation
    http.ts               Request security and error response helpers
    money.ts              Integer-paise allocation and formatting
    prisma.ts             Reused Prisma client
    rate-limit.ts         Upstash production limiter / local development limiter
    receipt.ts            Receipt validation and GST/quantity expansion
prisma/
  schema.prisma
  migrations/
```

### Database design

PostgreSQL stores `User`, `Bill`, `RawReceipt`, `BillItem`, `GeneratedItem`, `Person`, and `Assignment`. All stored amounts use integer paise. Bill-owned rows have soft-delete timestamps; foreign keys and indexes support bill lookups and cleanup. An assignment has one unique generated-item reference and either a person reference or the `isCommon` flag.

### State management

`useReceiptStore` persists receipt details and processed unit items in local storage. `useAssignmentStore` persists people and one target per generated item; targets are a person ID, `common`, or unassigned. `useUiStore` owns the light/dark preference. The server validates the complete assignment before a bill is saved.

### API design

| Route | Responsibility |
|---|---|
| `POST /api/upload` | Require a Google sign-in; validate image MIME, size (4 MB), and file signature; store as a private Cloudinary asset and issue a 15-minute signed download URL |
| `POST /api/upload` | Require a Google sign-in; store the image and return its ID plus the Gemini model name. The browser then sends the image to Gemini with the signed-in user's Google OAuth token |
| `POST /api/process-bill` | Validate bill math, distribute GST over unit items, cap expanded receipts at 50 |
| `POST /api/validate-bill` | Check known targets, unique assignment, completeness, and exact totals |
| `POST /api/save-bill` | Re-validate and atomically persist receipt, items, people, and assignments |
| `GET /api/bill/[id]` | Return a saved bill without raw OCR text |

OCR parsing is intentionally an editable estimate: receipt layouts vary, so the review screen requires the user to confirm extracted names, quantities, tax, and totals before processing. Users sign in with Google, and the bill image is read by that user's Gemini through their OAuth token; uploads and reads are refused without a sign-in. The Gemini call runs in the browser with the signed-in user's token (the server function time limit is too short for Gemini), so the token is readable by page scripts while the session is active. In development without Cloudinary credentials, images are kept in a restricted local temporary directory and read the same way. When no development database is configured, completed splits are stored as restricted local JSON records in a temporary directory. Production uploads, Gemini reading, and persistence use private Cloudinary, Gemini, and PostgreSQL.

### UI architecture

The App Router shell contains five guided states: landing, capture, receipt review, assignment, and final summary. The assignment state has exactly three board sections (Items, Common, People); Dnd Kit sensors support pointer, touch, and keyboard interaction, with a native assignment control as a keyboard-friendly alternative. The responsive interface uses source-owned shadcn-compatible components, Tailwind configuration, Framer Motion transitions, and Lucide icons.

## Financial behavior

- Every amount is an integer number of paise; conversion to rupees is limited to display and input boundaries.
- GST is allocated proportionally across each expanded unit using largest-remainder allocation. Ties are resolved by receipt order, so results are stable.
- Unit base amounts and GST shares are independently reconciled; generated item totals equal the receipt grand total exactly.
- Common expenses are shared evenly, with leftover paise assigned in people-row order.
- More than 50 expanded items is rejected before item expansion.

## Requirements

- Node.js 22+
- npm
- PostgreSQL 16+
- A Cloudinary account
- A Google Cloud project with the Generative Language API enabled and an OAuth 2.0 Web client (Google sign-in)
- Upstash Redis REST credentials for production rate limiting

## Local setup

1. Copy `.env.example` to `.env.local`. Set `DATABASE_URL`, the Cloudinary credentials, and the Auth variables (`AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`) to use the production-equivalent integrations; the database and Cloudinary settings are optional for the local development fallbacks. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI on the OAuth client, and enable the Generative Language API on the project. While the OAuth consent screen is in testing mode, only the accounts listed as test users can sign in, and users must keep the Gemini permission checked on the consent screen. Sensitive-scope verification by Google is required before the app is open to all users.
2. Install dependencies and generate Prisma's client:

   ```sh
   npm install
   npx prisma generate
   ```

3. If using PostgreSQL, start it and apply migrations:

   ```sh
   docker compose up -d db
   npm run db:deploy
   ```

4. Start the app:

   ```sh
   npm run dev
   ```

   Visit `http://localhost:3000`. Sign in with Google to upload a bill. When Cloudinary credentials are absent in development, image upload uses local temporary storage. When `DATABASE_URL` is absent, completed splits use local temporary storage instead; both fallbacks are disabled in production.

## Environment variables

| Variable | Required | Notes |
|---|---:|---|
| `DATABASE_URL` | Production | PostgreSQL connection string; development uses temporary local persistence when unset |
| `CLOUDINARY_CLOUD_NAME` | For image scans | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For image scans | Server-only API key |
| `CLOUDINARY_API_SECRET` | For image scans | Server-only secret |
| `GEMINI_MODEL` | No | Gemini model used to read bills; default `gemini-3-flash-preview`; `gemini-3.8-flash` hung on bill reads in testing |
| `AUTH_SECRET` | Yes | Secret used to encrypt the session cookie (`npx auth secret` generates one) |
| `AUTH_GOOGLE_ID` | Yes | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Yes | Google OAuth client secret (server-only) |
| `AUTH_URL` | Production | Public app origin, for example `https://splitItto.example.com` |
| `AUTH_TRUST_HOST` | Docker/Netlify | Set to `true` when the host is not auto-detected |
| `UPSTASH_REDIS_REST_URL` | Production | Distributed rate-limit store |
| `UPSTASH_REDIS_REST_TOKEN` | Production | Upstash REST token |
| `RATE_LIMIT_MAX_REQUESTS` | No | Default 20 requests per window and client IP |
| `RATE_LIMIT_WINDOW_MS` | No | Default 60,000 milliseconds |

In development the rate limiter is process-local. Production API writes and uploads intentionally fail closed with HTTP 503 unless Upstash is configured.

## Run and validate

```sh
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Playwright starts the development server and covers a complete manually entered split. The test stubs only the final persistence endpoints; unit and route tests exercise real paise calculations and receipt processing.

## Docker deployment

Set Cloudinary, Google OAuth, Auth, and Upstash variables in the deployment environment, then run:

```sh
docker compose up --build
```

Compose starts PostgreSQL, waits for its health check, applies Prisma migrations, and then starts the standalone Next.js server. Replace the sample PostgreSQL credentials and configure durable backups, TLS, and secret management before exposing this Compose stack publicly.

## Netlify deployment

1. Provision hosted PostgreSQL, Cloudinary, a Google OAuth web client (with the Generative Language API enabled and the `generative-language.retriever` scope on the consent screen), and optionally Upstash Redis.
2. Link the repository to a Netlify site and set all production environment variables for the `production` context. Netlify bakes variables in at build time, so redeploy after changing them.
3. Deploy with `netlify deploy --build --prod`. Apply committed migrations to the production database with `npm run db:deploy` before directing traffic to a schema-incompatible release.
4. Set `AUTH_URL` to the site origin, confirm the origin uses HTTPS, and confirm the Cloudinary upload folder has the expected access and retention policy.

Netlify synchronous functions stop after 10 seconds on the free tier, which is why Gemini is called from the browser.
