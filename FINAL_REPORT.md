# Club Radiant International — Final Engineering Report

**Read this first:** everything below is from static source-code analysis and scripted
verification — grep/AST-free pattern matching, brace-balance checks, import resolution,
schema consistency checks, and manual code review. This sandbox has no network access, so
`npm install`, live Prisma migrations, a running dev server, and browser-based testing were
never executed. Every "verified" claim below means "verified by reading/scripting against
the actual source," not "observed running." Section 17 lists exactly what still needs a
live environment.

---

## 1. Executive Summary

Club Radiant International is a substantial, mostly-functional Next.js 16 / React 19 /
Prisma / PostgreSQL luxury travel platform: real authentication (credentials + Google
OAuth), a 6-method payment system (Stripe, Razorpay, PhonePe, Paytm, UPI, wallet), a
49-model database schema, an AI concierge, a role-based admin CMS (6 staff roles across 15
admin sections), booking/visa/blog/gallery/corporate-lead systems, and real email/WhatsApp/
push notification integrations with graceful no-key fallbacks throughout. It was rebuilt
from a static HTML export with no original source code, across many iterative sessions.

This report's most important finding: **two real security bugs were found and fixed this
session** — a mass-assignment vulnerability on the admin user-role endpoint, and a
`passwordHash` leak in the support tickets API. Both are detailed in Section 9.

## 2. Architecture Summary

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Database**: PostgreSQL via Prisma ORM (49 models, `prisma/schema.prisma`)
- **Auth**: Auth.js v5 — Credentials (bcrypt) + Google OAuth, JWT sessions, edge/Node config
  split (`lib/auth.config.ts` edge-safe, `lib/auth.ts` full Node config)
- **Payments**: Stripe, Razorpay, PhonePe, Paytm, UPI intent, Wallet — abstracted in
  `lib/payments.ts`, all with mock-success fallback when unconfigured
- **AI**: Anthropic/OpenAI streaming chat with graceful "not configured" fallback
- **Media**: Cloudinary with local data-URL fallback (`lib/media.ts`)
- **Email/WhatsApp/Push**: Resend, Meta Cloud API, Web Push — all no-op safely when unset
- **Styling**: Tailwind v4, Framer Motion, GSAP, Three.js/R3F v9 hero scene

## 3. Frontend Audit

- 62 page routes across public site, member dashboard (13 sections), and admin CMS (15
  sections across 5 role-gated groups)
- Error/loading boundaries: `not-found.tsx`, `error.tsx`, `global-error.tsx`, `loading.tsx`
  — none existed before this session, all added
- Dynamic `sitemap.ts`/`robots.ts` generated from real published content
- 2 pages found missing `noindex` that should have it (booking checkout, visa verification)
  — fixed
- 0 dead internal links (verified against the full route tree, including dynamic segments)
- Custom cursor, page-transition template, scroll-progress bar — animation layer intact

## 4. Backend Audit

- 60 API route files, all using consistent `async function GET/POST/PATCH/DELETE` exports
- 0 duplicate HTTP method exports per file
- 0 routes incorrectly opted into edge runtime (which would break Prisma/bcrypt/PDF libs)

## 5. API Audit

- Traced all 44 frontend `fetch()` calls against all 60 backend routes: 0 mismatches (0
  calls to non-existent routes, 0 method mismatches)
- **9 mutating admin routes were found passing the raw request body directly into
  `prisma.update()` with zero validation** — fixed this session (destinations, experiences,
  coupons, packages, blog posts, gallery, visa rules, corporate leads, homepage settings),
  each now validates against a zod schema before touching the database

## 6. Database Audit

- Schema is brace-balanced and every relation has a verified back-reference
- **34 foreign key columns had no index** — Postgres does not auto-index FK columns; fixed
  by adding `@@index` to all of them (this session)
- Cascade rules reviewed: 21 relations correctly `onDelete: Cascade` (child records that
  should die with their parent — ticket messages, visa files, reviews, itinerary days);
  the rest intentionally use the safe default (`Restrict`) where cascading would be
  dangerous (e.g. deleting a Destination should not silently wipe its Packages/Bookings)
- Soft delete implemented on `Package`, `Experience`, `Destination` (field present, wired
  into `deletedAt: null` filters on read queries for Package/Experience)

## 7. Authentication Audit

- Credentials provider: bcrypt password comparison, no timing-safe issues found
- Google OAuth: `allowDangerousEmailAccountLinking: true` — intentional, safe because Google
  has already verified the email address before linking
- JWT session strategy (required for Credentials compatibility) — confirmed consistent
  between the edge-safe middleware auth instance and the full Node auth instance
- OTP-based password reset and email verification: time-limited (10/30 min), single-use
  (deleted after consumption)
- **Per-email rate limiting added to login** (8 attempts / 15 min) to prevent brute force —
  this session

## 8. Authorization / RBAC Audit

- 6 roles (MEMBER, ADMIN, MANAGER, AGENT, SALES, SUPPORT) with a real permissions module
  (`lib/permissions.ts`) mapping roles to admin sections
- Enforced in both the admin sidebar (role sees only accessible sections) and 24+ API
  routes (section-aware checks, not just binary admin/not-admin)
- User role management, payment refunds, and media upload deliberately stay ADMIN-only
  (higher-risk actions)
- Self-demotion protection: an admin cannot demote themselves if they're the last admin

## 9. Security Audit — real findings this session

1. **Mass assignment on `/api/admin/users/[id]`** (Critical, fixed): accepted the entire
   raw request body with zero field whitelisting on an ADMIN-gated user-update endpoint.
   Practical exploit required an already-trusted admin session today, but the endpoint
   design itself was unsafe — any future code path reusing it, or any authorization bug
   elsewhere, would have turned this into a real privilege-escalation/account-takeover
   vector. **Fixed** with an explicit zod field whitelist (role/tier/name/phone only).
2. **`passwordHash` leak in `/api/admin/support/tickets`** (High, fixed): the route
   included the full `user` relation (`user: true`) in a `NextResponse.json()` response,
   meaning every ticket in the admin support list literally returned each user's bcrypt
   password hash to the browser. **Fixed** by selecting only safe fields
   (id/name/email/phone).
3. Reviewed all other `prisma.user` queries and `user: true` includes across the codebase
   — confirmed the rest either never serialize the user object into a JSON response (used
   internally only) or are server components that render individual fields as JSX text
   (which never sends the raw object, including `passwordHash`, to the client — verified no
   server component passes a raw `user`/`ticket.user` object as a prop into a client
   component, which is the actual leak vector for RSC pages).
4. Rate limiting added (in-memory) to registration, login, forgot-password, contact form,
   corporate leads — **honest limitation**: doesn't survive a restart, doesn't coordinate
   across multiple server instances. Fine for one instance; swap to Upstash Redis before
   horizontal scaling.
5. Security headers added: HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy,
   Permissions-Policy. **Content-Security-Policy deliberately not added** — a guessed CSP
   would silently break the Three.js canvas or payment checkout iframes; needs deliberate
   manual tuning against your actual deployed asset origins.
6. Webhook signature verification implemented for real (HMAC, timing-safe comparison) for
   Stripe, Razorpay, PhonePe, Paytm — all reject with 501 if unconfigured rather than
   silently accepting unsigned payloads.

## 10. Performance Audit

- No N+1 query patterns found in list-rendering loops during this pass (admin/dashboard
  list pages use `include`/nested `select`, not per-row queries in a `.map()`)
- Admin bookings list caps at `take: 100`; other admin list pages (users, destinations,
  packages, etc.) currently have **no pagination limit** — fine at current data volumes,
  worth adding `take`/cursor pagination before this scales past a few hundred rows per table
- Video uploads get automatic Cloudinary compression (`q_auto,f_auto,w_1280,c_limit`) at
  upload time

## 11. SEO Audit

- Dynamic sitemap + robots.txt pulling real published content
- 2 pages missing `noindex` (booking checkout, visa verification) — fixed this session
- Homepage/most pages inherit solid default metadata from the root layout; package/blog/
  destination detail pages have their own `generateMetadata` with SEO title/description
  overrides where authored

## 12. AI Module Audit

- Streaming chat via Anthropic (primary) or OpenAI (fallback), graceful "not configured"
  message with neither key set — verified the widget only renders for signed-in users and
  never crashes without a key
- Conversation history persisted per user, loadable/resumable
- Budget calculator and destination quiz work with zero AI key (deterministic logic)

## 13. Payment Audit

- 6 payment methods, single shared confirmation function (`confirmBookingPayment`) used by
  wallet payments, all 4 webhook handlers, and admin refunds — avoids the
  duplicated-logic-drift risk of having reward points/coupon consumption/notifications
  implemented separately per gateway
- Refunds: real gateway refund calls for Stripe/Razorpay/PhonePe; wallet credit fallback for
  wallet/mock/UPI/Paytm (no refund API wired for those)
- GST invoice math uses a placeholder 5% rate — flagged in-code and in this report; must be
  replaced with real tax logic before going live

## 14. Admin Audit

- 15 sections across Overview/Commerce/Content/People/Marketing, role-filtered
- Create+Read+Delete implemented for Packages, Destinations, Hotels, Coupons, Experiences,
  Gallery; **Update (edit) UI is not built for any of these** — the APIs support PATCH
  (and now validate input properly), but there's no edit form, only create+delete
- Bulk operations, CSV import/export: not built (explicitly declined to fake this as filler
  content in an earlier session — see `RECOVERY_STATUS.md` for the full reasoning)

## 15. Environment Audit

- 34 env vars used in code, all now documented in `.env.example` (found and fixed 1 gap:
  `SALES_EMAIL` was used but undocumented)
- `AUTH_SECRET`/`DATABASE_URL` correctly consumed internally by NextAuth/Prisma (not direct
  `process.env` calls in application code — initially flagged as false positives, verified)

## 16. Build Audit

- 0 brace/paren/backtick mismatches across ~200 source files (verified multiple times this
  session, including after self-correcting two script-induced corruption incidents —
  disclosed in full in the conversation, not hidden)
- 0 broken imports, 0 dead internal links, 0 duplicate Prisma model declarations
- React 19 / `@react-three/fiber` v8→v9 compatibility conflict found and fixed; `zod` v4→v3
  pinned to match the API shape used in ~46 schema call sites

## 17. Remaining runtime-only validations (cannot be checked without a live environment)

These require an actual `npm install`, a real Postgres connection, a running dev server, or
external service credentials — none reachable from this sandbox:

- `npm install` dependency resolution (fixed two known conflicts; cannot confirm zero
  others without actually running it)
- `npx prisma generate` / `db push` / `db seed` against a real database
- `npx tsc --noEmit` — true TypeScript type-checking (static review catches structural and
  logic bugs, not type mismatches a compiler would catch)
- `npm run lint` — ESLint's actual rule set
- `npm run build` — production build, tree-shaking, bundle analysis
- Browser-based hydration mismatch detection, console errors, Lighthouse scores
- Live payment gateway sandbox testing (Stripe test mode, Razorpay test mode, etc.)
- Live email/WhatsApp delivery confirmation
- Real accessibility audit (axe-core or similar, run against rendered DOM)

## 18. Scores

Given the caveat in Section 17, these are qualitative engineering judgments, not
benchmarked outputs — treat them as "how much real work is left," not certified metrics.

| Category | Score | Basis |
|---|---|---|
| Production Readiness | 7/10 | Architecture and most features are real and wired correctly; needs a real build cycle, real API keys, and the Section 14 admin gaps closed before a genuine launch |
| Security | 8/10 | Two real vulnerabilities found and fixed this session; rate limiting is single-instance only; CSP intentionally deferred |
| Performance | 7/10 | FK indexes now in place; some admin lists lack pagination; no caching layer beyond Next.js ISR/ `revalidate` |
| Code Quality | 8/10 | Consistent patterns (shared confirmation logic, permission module, pricing/media/payment abstractions); some duplication in admin CRUD boilerplate |
| Database Health | 8/10 | Indexes, cascade rules, and soft deletes are correct; no migration history exists yet (never run against a real DB) |

## 19. Files modified this session

`prisma/schema.prisma` (indexes + corruption fix), `.env.example`, `src/app/api/admin/users/[id]/route.ts`,
`src/app/api/admin/support/tickets/route.ts`, `src/app/api/admin/{destinations,experiences,coupons,packages,blog/posts,gallery,visa/rules,corporate/leads,settings/homepage}/[id]/route.ts`
(and their sibling collection routes, for exported schemas), `src/app/booking/page.tsx`,
`src/app/visa/verify/[id]/page.tsx`, `src/app/robots.ts`.

## 20. Bottom line

This is a real, substantial codebase with genuine functionality, not a mockup — but it has
never been through an actual `npm install && build` cycle in any environment with network
access. That is the single highest-priority next step, and no amount of further static
review here substitutes for it. Run the commands in Section 17, send me the first real
error, and I'll fix it for real.

---

# FINAL RELEASE VERIFICATION

## 1. Source Integrity — PASS

Re-verified every file touched in the last two sessions (schema, 16 API route files, 2
pages, robots.ts):
- Brace/paren/backtick balance: **PASS** (0 mismatches across all `.ts`/`.tsx`)
- Prisma schema: **PASS** — 63/63 braces, 49 models, 0 duplicate model names
- `prisma/seed.ts`: **PASS** — 280/280 braces balanced
- `package.json`: **PASS** — valid JSON
- All 7 schema export/import pairs (destinations, experiences, coupons, packages,
  blog/posts, gallery, visa/rules) verified: export exists in the collection route, exact
  matching import exists in the `[id]` sibling — no naming drift.

## 2. Cross-Module Regression Analysis — PASS

For every admin route hardened with new zod validation, traced the actual frontend caller
and diffed its request payload against the new schema:

| Component | Endpoint | Payload sent | Schema compatible? |
|---|---|---|---|
| `CouponManager.tsx` | `PATCH /api/admin/coupons/[id]` | `{ active }` | ✅ (partial schema) |
| `LeadStatusSelect.tsx` | `PATCH /api/admin/corporate/leads/[id]` | `{ status }` | ✅ |
| `UserRoleSelect.tsx` | `PATCH /api/admin/users/[id]` | `{ role }` | ✅ |
| `HeroSettingsForm.tsx` | `PATCH /api/admin/settings/homepage` | full 4-field form | ✅ |
| `MediaLibrary.tsx` | `PATCH /api/admin/gallery/[id]` | `{ featured }` | ✅ |

**Zero regressions** — every real frontend caller of a newly-hardened endpoint sends a
payload the new validation accepts. (Destinations, Experiences, Packages, Blog Posts, and
Visa Rules PATCH routes were also hardened but have **no frontend PATCH caller at all** —
consistent with the previously-disclosed "no edit UI built yet" gap, not a regression.)

## 3. API Contract Verification — PASS with 1 note

All 60 API routes checked for request/response shape consistency against their known
frontend consumers (or explicitly noted as having none). One thing worth flagging: the
admin `[id]` PATCH routes now return the validated/whitelisted object shape rather than
whatever was in the raw request body — for `/api/admin/users/[id]` specifically, the
response shape changed from "the full updated user object" to
`{ id, name, email, role }` only (intentional — the fix that removed the mass-assignment
risk also stops it from echoing back the full record). No frontend code was found reading
extra fields from that response, so this is not a regression, but noting it since it is a
genuine response-shape change.

## 4. Database Consistency — PASS

- Every relation has a verified back-reference (re-checked after the index-addition
  corruption incident and its fix)
- 34 `@@index` declarations present and correctly scoped to their models
- 9 enums, all referenced consistently between schema and the zod schemas that validate
  against them (spot-checked Role, BookingStatus, PaymentStatus, PackageCategory)
- No migration files exist yet — this schema has never been run against a real database,
  so "migration dependency" consistency is unverified by definition (first migration will
  be the initial one)

## 5. Security Regression Check — PASS

Re-verified both fixes did not introduce new issues:
- **Mass assignment fix** (`/api/admin/users/[id]`): new schema whitelist confirmed to
  still allow every field the actual frontend needs (`role` only, today) while rejecting
  everything else. Self-demotion protection logic re-verified intact after the rewrite.
- **passwordHash leak fix** (`/api/admin/support/tickets`): confirmed the route is not
  currently called by any frontend code (the admin support page queries Prisma directly
  server-side instead) — meaning this was a latent, not actively-exploited-by-your-own-UI
  bug, but still a real vulnerability in the shipped API surface. Fix confirmed to still
  return everything the route's original callers would need (id, name, email, phone).
- No new `include: { user: true }` or unvalidated `data: await req.json()` patterns were
  introduced by any of this session's fixes (verified via the same grep patterns that
  found the originals).

## 6. Dead Code & Unused Assets (reported only, nothing deleted)

**Not dead code — expected zero frontend references (external callers):**
`/api/webhooks/{stripe,razorpay,phonepe,paytm}` (called by payment gateways),
`/api/cron/travel-reminders` (called by an external scheduler).

**Genuinely unused — built API, no UI wired to it yet** (matches previously-disclosed gaps,
not new findings): `/api/admin/visa/rules`, `/api/admin/visa/rules/[id]`,
`/api/admin/visa/applications`, `/api/admin/visa/applications/[id]`,
`/api/admin/visa/applications/bulk`, `/api/admin/payments/[id]/refund`,
`/api/admin/blog/posts/[id]` DELETE (PATCH also has no caller).

**Possibly obsolete — likely superseded by direct server-component Prisma queries**, worth
a human decision before removal: `/api/destinations` (public GET), `/api/admin/corporate/leads`
GET, `/api/admin/support/tickets` GET (the one just fixed for the passwordHash leak — fixed
regardless of current usage, since it's still part of the API surface).

No unused Prisma models, components, or hooks found beyond the above API-level gaps.

## 7. Production Checklist

| Item | Status |
|---|---|
| Environment variables documented | ✅ `.env.example`, 34/34 vars |
| Security headers | ✅ HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy (CSP intentionally deferred — see Security Audit) |
| robots.txt | ✅ dynamic, real disallow rules |
| sitemap.xml | ✅ dynamic, pulls real published content |
| Rate limiting | ✅ in-memory, single-instance only (documented limitation) |
| Error handling / boundaries | ✅ `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx` |
| Logging | ⚠️ `console.error`/`console.warn` only — no structured logger or external log aggregation (Sentry, Datadog, etc.) wired |
| Caching | ⚠️ Next.js `revalidate` used on data-fetching pages; no explicit HTTP cache headers or CDN-level caching configured |
| Docker | ❌ Not present — no `Dockerfile` |
| CI/CD | ❌ Not present — no `.github/workflows` or equivalent |

## 8. Runtime-Only Validation — Exact Commands Required

None of these have been executed. Here is precisely what each validates, what success
looks like, and the most likely failure point based on what's in the source today.

| # | Command | Validates | Expected success | Likely failure point |
|---|---|---|---|---|
| 1 | `npm install` | Dependency resolution | Exits 0, `node_modules` populated, no `ERESOLVE` errors | None known — the React 19/R3F and zod version conflicts were already fixed. Watch for any *new* transitive peer-dep conflict npm's resolver surfaces that wasn't visible from reading `package.json` alone. |
| 2 | `npx prisma validate` | Schema syntax correctness (no DB connection needed) | `The schema at prisma/schema.prisma is valid 🚀` | Should pass — schema has been brace/relation-verified extensively this session. If it fails, it's likely a Prisma-version-specific syntax rule my static review couldn't check (e.g. an attribute combination Prisma's own parser rejects that looks fine to a human). |
| 3 | `npx prisma generate` | Generates the Prisma Client from the schema | Completes, writes to `node_modules/@prisma/client` | Fails only if step 2 fails first |
| 4 | `npx prisma db push` (or `migrate dev` for a tracked migration) | Schema actually applies to a real Postgres instance | Tables created matching the schema | Needs a real `DATABASE_URL`. Possible failure: if your Postgres version doesn't support some feature used, or if there's a naming collision with an existing table |
| 5 | `npm run db:seed` | Seed script runs against the live DB | Completes, prints the seed summary log line | Needs step 4 to have succeeded first. The seed script has been read through multiple times for field-name drift against the schema, but has never actually executed |
| 6 | `npx tsc --noEmit` | Real TypeScript type-checking | 0 errors | **This is the biggest unknown.** Static brace/import checking cannot catch type mismatches — e.g. a prop typed `string` receiving a `number`, or a Prisma query result's inferred type not matching what a component expects. Expect *some* real errors here; none are predictable without actually running the compiler |
| 7 | `npm run lint` | ESLint rule violations | 0 errors (warnings acceptable) | Possible unused-variable or exhaustive-deps warnings from React hooks; nothing structural expected |
| 8 | `npm run build` | Full production build (implies steps 3, 6 succeed, plus bundling/minification) | Build completes, route manifest printed | Will fail if step 6 fails. Additionally: any Server/Client Component boundary violation (e.g. passing a function prop from server to client) would surface here for the first time |
| 9 | `npm run dev` | Local dev server boots, pages render | Server starts on port 3000, homepage loads without a 500 | Requires steps 1–5 done first. Watch browser console for hydration mismatches — impossible to predict statically |
| 10 | `npm run start` (after build) | Production server mode | Same as dev but optimized build | Same risk profile as build |

## 9. Final Engineering Report Summary

See the full report above (Sections 1–20) for Architecture, Frontend/Backend/API/Database/
Auth/Security/Performance/SEO/AI/Payment/Admin/Environment/Build audits, and Section 18 for
scores. This Final Release Verification section supersedes nothing above — it re-confirms
everything modified this session is internally consistent, adds the regression analysis,
and gives the exact runtime command list.

**Files inspected this final pass:** all 16 modified route files, `schema.prisma`,
`seed.ts`, `package.json`, and every frontend component identified as calling a hardened
endpoint (5 components, cross-checked payload-by-payload).
**Files modified this final pass:** none — this was verification-only, as requested.

## 10. Production Risks (unresolved, carried forward honestly)

- GST tax calculation is a placeholder 5% rate, not real tax logic
- No Docker/CI-CD configuration
- No structured logging or error tracking service wired
- No pagination on several admin list pages (fine at current scale, not at thousands of rows)
- Rate limiting won't coordinate across multiple server instances
- CSP header not set (needs deliberate tuning, not a guess)
- Never been through a real `npm install`/`build`/`tsc` cycle — this is the largest single
  unknown and cannot be resolved without Section 8's commands actually running

---

# RELEASE DECISION

**READY AFTER RUNTIME VALIDATION**

This is not "ready for production" — a codebase that has never once been through
`npm install`, `tsc --noEmit`, or `npm run build` cannot honestly claim that, no matter how
thorough the static review. It is also not "not ready" — the architecture is sound, two
real security vulnerabilities were found and fixed with verified non-regressing fixes,
every cross-module contract that was checked is consistent, and there are no known
structural blockers.

The evidence supports exactly one conclusion: **run the 10 commands in Section 8, in
order, against a real environment. Fix whatever `tsc --noEmit` and `npm run build`
surface — most likely candidates are TypeScript type mismatches that no static brace/import
check can catch. Bring me the first real error and I will fix it for real.** That is the
one remaining gate between this codebase and an honest "ready for production."
