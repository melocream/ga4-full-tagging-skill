/**
 * Copy-paste call patterns. Drop into your components as needed.
 * All helpers no-op when NEXT_PUBLIC_GA4_MEASUREMENT_ID is empty.
 */
import {
  trackContactClick,
  trackLeadSubmit,
  trackRequestConsultation,
  trackExploreMarblo,
  trackEarlyAccess,
  trackCaseView,
  trackBlogRead,
  trackOutboundClick,
  trackDownloadClick,
  trackDemoView,
  trackLangToggle,
  sendEvent,
} from '@/lib/gtag';

// ─────────────────────────────────────────────────────────
// 1. Contact CTA — Header / Hero / Footer / inline
// ─────────────────────────────────────────────────────────
function ContactCTA() {
  return (
    <a
      href="/contact"
      onClick={() => trackContactClick('header')}
    >
      Contact us
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 2. Lead generation — form submit success
// ─────────────────────────────────────────────────────────
async function handleSubmit(formData: FormData) {
  const res = await fetch('/api/contact', { method: 'POST', body: formData });
  if (res.ok) {
    // Only on success — not on click. Reflects real lead.
    trackLeadSubmit(String(formData.get('inquiryType') ?? 'general'));
  }
}

// ─────────────────────────────────────────────────────────
// 3. Diagnostic / consultation request
// ─────────────────────────────────────────────────────────
function ConsultationCTA() {
  return (
    <a
      href="/consulting"
      onClick={() => trackRequestConsultation('hero')}
    >
      Request free diagnostic
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 4. Product exploration CTA (replace with your product name)
// ─────────────────────────────────────────────────────────
function ProductCTA() {
  return (
    <a
      href="/marblo"
      onClick={() => trackExploreMarblo('home-cards')}
    >
      Explore Marblo
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 5. Beta / waitlist signup
// ─────────────────────────────────────────────────────────
function BetaCTA() {
  return (
    <a
      href="/beta"
      onClick={() => trackEarlyAccess('hypemarc_ai', 'home-banner')}
    >
      Get early access
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 6. Case study card
// ─────────────────────────────────────────────────────────
function CaseCard({ id, industry }: { id: string; industry: string }) {
  return (
    <a
      href={`/cases/${id}`}
      onClick={() => trackCaseView(id, industry)}
    >
      View case
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 7. Blog post entry — useEffect on the post page
// ─────────────────────────────────────────────────────────
import { useEffect } from 'react';

function BlogPost({ slug, category }: { slug: string; category: string }) {
  useEffect(() => {
    trackBlogRead(slug, category);
  }, [slug, category]);
  return <article>...</article>;
}

// ─────────────────────────────────────────────────────────
// 8. Outbound link (mailto, external URLs)
// ─────────────────────────────────────────────────────────
function OutboundLink({ url, label }: { url: string; label: string }) {
  return (
    <a
      href={url}
      onClick={() => trackOutboundClick(url, 'footer')}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 9. Download (PDF / ZIP / etc.)
// ─────────────────────────────────────────────────────────
function DownloadLink({ filename }: { filename: string }) {
  return (
    <a
      href={`/downloads/${filename}`}
      onClick={() => trackDownloadClick(filename, 'resources-page')}
      download
    >
      Download {filename}
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// 10. Language toggle
// ─────────────────────────────────────────────────────────
function LangToggle({ current, to }: { current: string; to: string }) {
  return (
    <button onClick={() => trackLangToggle(current, to)}>
      {to.toUpperCase()}
    </button>
  );
}

// ─────────────────────────────────────────────────────────
// 11. Custom event — escape hatch via sendEvent
// ─────────────────────────────────────────────────────────
function PricingCard({ plan }: { plan: string }) {
  return (
    <button
      onClick={() => sendEvent('view_pricing', { plan_name: plan, cta_location: 'pricing-page' })}
    >
      Select {plan}
    </button>
  );
}

export {
  ContactCTA,
  ConsultationCTA,
  ProductCTA,
  BetaCTA,
  CaseCard,
  BlogPost,
  OutboundLink,
  DownloadLink,
  LangToggle,
  PricingCard,
};
