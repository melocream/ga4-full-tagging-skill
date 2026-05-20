# GA4 Full Tagging Skill

> Production-grade GA4 (Google Analytics 4) full-event tagging template for Next.js 14+ App Router projects.

A reusable Claude Code skill + drop-in templates that turn a new Next.js site into a fully-tagged GA4 property in **under 10 minutes**. Includes 12+ standard event helpers, automatic page-view tracking, environment-aware no-op fallback, and a complete tagging guide.

Extracted from production use at [Hypemarc Website](https://www.hypemarc.com).

---

## What's Inside

```
ga4-full-tagging-skill/
├── README.md                              ← You are here
├── SKILL.md                               ← Claude Code skill definition
├── templates/
│   ├── lib/gtag.ts                        ← Event helpers (single source of truth)
│   ├── components/GoogleAnalytics.tsx     ← gtag.js loader + auto pageview
│   └── docs/GA4_TAGGING_GUIDE.md          ← Implementation + measurement guide
├── examples/
│   ├── README.md                          ← How to use the helpers in components
│   └── component-examples.tsx             ← Copy-paste call patterns
└── LICENSE                                ← MIT
```

---

## Why use this

| Without this skill | With this skill |
|---|---|
| Scattered `gtag('event', ...)` calls across components | Single `lib/gtag.ts` source of truth — refactor in one place |
| Inconsistent event names (camelCase, snake_case, mixed) | GA4-compliant snake_case enforced by typed helpers |
| Forget to handle missing `NEXT_PUBLIC_GA4_MEASUREMENT_ID` → runtime errors | Automatic no-op when env var is empty |
| Re-invent event catalog per project | 12+ standard events ready (contact, lead, blog, case, lang toggle, outbound, ...) |
| New devs don't know which events to mark as Key Events | `docs/GA4_TAGGING_GUIDE.md` ships with conversion table + setup checklist |

---

## Quick Start (manual)

### 1. Copy the templates into your Next.js project

```bash
cp templates/lib/gtag.ts             your-project/lib/gtag.ts
cp templates/components/GoogleAnalytics.tsx  your-project/components/GoogleAnalytics.tsx
cp templates/docs/GA4_TAGGING_GUIDE.md       your-project/docs/GA4_TAGGING_GUIDE.md
```

### 2. Mount `GoogleAnalytics` in your root layout

```tsx
// app/layout.tsx (or app/[locale]/layout.tsx)
import { Suspense } from 'react';
import GoogleAnalytics from '@/components/GoogleAnalytics';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
```

### 3. Add the env var

```bash
# .env.local
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

> If the env var is empty, **everything no-ops cleanly**. No runtime errors, no console spam.

### 4. Call helpers from components

```tsx
import { trackContactClick, trackLeadSubmit } from '@/lib/gtag';

<Link onClick={() => trackContactClick('header')}>Contact</Link>

// On form submit success:
trackLeadSubmit('demo_request');
```

### 5. Done

Deploy, then in **GA4 → Admin → Events** mark `generate_lead` as a Key Event. That's the only manual GA4-side step.

---

## Quick Start (Claude Code skill)

If you've installed this as a Claude Code skill (`~/.claude/skills/ga4-full-tagging/`):

```
You: /ga4-full-tagging
Claude: I'll add GA4 full tagging to your Next.js project. Where is the project root?
You: ./
Claude: [creates lib/gtag.ts, components/GoogleAnalytics.tsx, docs/GA4_TAGGING_GUIDE.md]
       Done. Add NEXT_PUBLIC_GA4_MEASUREMENT_ID to .env.local and deploy.
```

---

## Event Catalog (out of the box)

### Conversion-critical (mark these as Key Events in GA4)

| Helper | Event name | When |
|---|---|---|
| `trackLeadSubmit(inquiryType)` | `generate_lead` | Contact form submitted successfully (server returned 2xx) |
| `trackContactClick(location)` | `click_contact_us` | Any CTA leading to the contact page/form |
| `trackRequestConsultation(location)` | `click_request_consultation` | "Request consultation" / "Book diagnostic" buttons |

### Engagement (track but not conversions)

| Helper | Event name | When |
|---|---|---|
| `trackExploreMarblo(location)` | `click_explore_marblo` | Replace with your product CTAs |
| `trackEarlyAccess(product, location)` | `click_early_access` | Beta signup / waitlist clicks |
| `trackCaseView(caseId, industry)` | `view_case_study` | Case study card click |
| `trackBlogRead(slug, category)` | `view_blog_post` | Blog post page entered |
| `trackOutboundClick(url, location)` | `click_outbound` | Any external link (mailto:, https://other.site, etc.) |
| `trackDownloadClick(name, location)` | `click_download` | PDF, ZIP, etc. |
| `trackDemoView(demoType)` | `view_demo` | Video play, demo modal opened |
| `trackLangToggle(from, to)` | `lang_toggle` | i18n language switch |
| `sendEvent(name, params)` | `<name>` | Generic — for any custom event |

### Automatic (GA4 Enhanced Measurement — no code)

Toggle on in GA4 → Admin → Data Streams → Enhanced Measurement:
- `page_view`, `scroll` (90%), `click` (outbound), `file_download`, `video_*`, `site_search`

---

## Customizing for your project

The helpers are organized as **"convention by default, customization by replacement"**. You're meant to:

1. Keep `sendEvent`, `pageview`, `GA_MEASUREMENT_ID` exports as-is (the core)
2. Replace product-specific helpers (`trackExploreMarblo`, `trackEarlyAccess`) with your own
3. Add new helpers following the same pattern

Example — add a new event:

```ts
// In your lib/gtag.ts (extending the template)
export function trackPricingView(plan: string) {
  sendEvent('view_pricing', {
    plan_name: plan,
  });
}
```

Then update `docs/GA4_TAGGING_GUIDE.md` event catalog section so future devs/GA4 admins know it exists.

---

## Naming Rules (GA4 best practice — built into helpers)

- **snake_case only** — no camelCase
- **Verb-first** — `click_xxx`, `view_xxx`, `generate_xxx`, `submit_xxx`
- **GA4 recommended names where applicable** — `generate_lead`, `sign_up`, `purchase`, `view_item`
- **Param keys**: ≤ 40 chars, lowercase snake_case
- **Param values**: ≤ 100 chars

See [GA4 recommended events](https://support.google.com/analytics/answer/9267735) for the canonical list.

---

## Safety guarantees

| Scenario | Behavior |
|---|---|
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` is empty/missing | All `sendEvent` calls become no-ops. No errors. Site works normally. |
| `window.gtag` is undefined (script load failed) | Guarded by `sendEvent` — safely skips |
| Param value is `undefined` | Stripped before sending (GA4 rejects undefined) |
| Server-side rendering / SSR | Helpers are client-only via `'use client'` — won't crash SSR |

---

## What's NOT included (intentional scope)

- ❌ Google Tag Manager (GTM) — this skill is **gtag.js direct**, simpler and better for code-first teams
- ❌ Server-side GA4 (Measurement Protocol v2) — separate concern
- ❌ Custom dimension *creation* (must be done in GA4 console once)
- ❌ E-commerce purchase / item events — add per project as needed

---

## Versioning

- **v1.0** (2026-05) — Initial extraction from Hypemarc Website
- Built for: Next.js 14+ (App Router) + TypeScript

---

## Related Skills

- **SEO/GEO Full Tagging Skill** — pair this with [seo-geo-skill](https://github.com/melocream/seo-geo-skill) for a complete analytics + search foundation.

---

## License

MIT. Use freely in commercial and personal projects.
