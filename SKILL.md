---
name: ga4-full-tagging
description: Use when adding Google Analytics 4 (GA4) to a Next.js 14+ App Router project, or when an existing project has scattered gtag() calls that need consolidating. Generates lib/gtag.ts (12+ event helpers with env-var-aware no-op fallback), components/GoogleAnalytics.tsx (auto pageview + script loader), and docs/GA4_TAGGING_GUIDE.md. User then adds NEXT_PUBLIC_GA4_MEASUREMENT_ID and marks generate_lead as a Key Event in GA4 console — that's the only manual step.
---

# GA4 Full Tagging — Skill Workflow

When invoked, this skill installs a production-grade GA4 tagging foundation into a Next.js App Router project.

## Pre-flight Checks

Before touching files, verify:

1. **Project is Next.js 14+ App Router** — check `next.config.ts` exists, `app/` directory present (not `pages/`)
2. **TypeScript** — `tsconfig.json` exists
3. **No existing gtag** — `lib/gtag.ts` doesn't already exist (or user explicitly wants to replace)
4. **Component path convention** — `components/` directory at project root, or determine via existing imports

If any check fails, ask the user before proceeding.

## Workflow

### Step 1 — Copy core templates

Read from `templates/` directory inside this skill and write to user project:

| Skill file | Destination | Notes |
|---|---|---|
| `templates/lib/gtag.ts` | `lib/gtag.ts` | Event helpers + sendEvent core |
| `templates/components/GoogleAnalytics.tsx` | `components/GoogleAnalytics.tsx` | Script loader |
| `templates/docs/GA4_TAGGING_GUIDE.md` | `docs/GA4_TAGGING_GUIDE.md` | Reference doc |

### Step 2 — Mount GoogleAnalytics in root layout

Find the root layout (`app/layout.tsx` or `app/[locale]/layout.tsx`) and inject:

```tsx
import { Suspense } from 'react';
import GoogleAnalytics from '@/components/GoogleAnalytics';

// Inside <body>:
<Suspense fallback={null}>
  <GoogleAnalytics />
</Suspense>
```

Place it **before** other components so the gtag script loads early.

### Step 3 — Add env var template

If `.env.example` exists, append:
```
NEXT_PUBLIC_GA4_MEASUREMENT_ID=
```

If `.env.example` doesn't exist, create one with this line.

### Step 4 — Verify build

Run `npm run build` (or `pnpm build` / `yarn build`) to ensure no TypeScript errors.

### Step 5 — Report to user

After completion, tell the user:

> Done. Three files added: `lib/gtag.ts`, `components/GoogleAnalytics.tsx`, `docs/GA4_TAGGING_GUIDE.md`. Next steps:
>
> 1. Create GA4 property at https://analytics.google.com and copy the Measurement ID (`G-XXXXXXXXXX`).
> 2. Add `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX` to your env (Vercel: Settings → Environment Variables; locally: `.env.local`).
> 3. Deploy / redeploy.
> 4. In GA4 → Admin → Events, mark `generate_lead` as a Key Event for conversion tracking.
>
> Use the helpers like this:
> ```tsx
> import { trackContactClick, trackLeadSubmit } from '@/lib/gtag';
> <Link onClick={() => trackContactClick('header')}>Contact</Link>
> ```
>
> See `docs/GA4_TAGGING_GUIDE.md` for the full event catalog.

## Customization (when user asks)

If the user's project has different product-specific CTAs, you can:

- **Rename product-specific helpers** — e.g., `trackExploreMarblo` → `trackExploreYourProduct`
- **Add new helpers** — follow the existing pattern:
  ```ts
  export function trackNewEvent(label: string, location: string) {
    sendEvent('snake_case_event_name', { label, cta_location: location });
  }
  ```
- **Update the guide** — append the new event to `docs/GA4_TAGGING_GUIDE.md` § 2 (Event Catalog)

## Safety

- **Never** hard-code a GA4 Measurement ID into source. Always use `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID`.
- **Always** preserve the env-var-empty no-op behavior (line in `gtag.ts`: `if (!GA_MEASUREMENT_ID) return;`).
- **Don't** install GTM-related packages unless the user explicitly requests GTM.
