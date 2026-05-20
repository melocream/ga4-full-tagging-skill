// GA4 tagging library — single source of truth for all event names.
// Naming follows GA4 best practices: snake_case, verb-first where possible.
// See docs/GA4_TAGGING_GUIDE.md for the full event catalog and conversion list.

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || '';

// -------------------------------------------------------------------------
// Pageview (called automatically by components/GoogleAnalytics.tsx)
// -------------------------------------------------------------------------
export function pageview(url: string) {
  if (!GA_MEASUREMENT_ID) return;
  window.gtag('config', GA_MEASUREMENT_ID, {
    page_path: url,
  });
}

// -------------------------------------------------------------------------
// Low-level event sender
// -------------------------------------------------------------------------
type EventParams = Record<string, string | number | boolean | undefined>;

export function sendEvent(eventName: string, params: EventParams = {}) {
  if (!GA_MEASUREMENT_ID) return;
  // Strip undefined values (GA4 rejects them).
  const cleaned: EventParams = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) cleaned[k] = v;
  }
  window.gtag('event', eventName, cleaned);
}

// =========================================================================
// CONVERSION-CRITICAL EVENTS — mark these as Key Events in GA4
// =========================================================================

/**
 * 문의 페이지·폼·CTA로 향하는 모든 클릭. 최상위 전환.
 * Mark as Key Event in GA4 (관리 → 이벤트 → 키 이벤트로 표시).
 */
export function trackContactClick(location: string, label?: string) {
  sendEvent('click_contact_us', {
    cta_location: location,
    cta_label: label,
  });
}

/**
 * Contact 폼 실제 제출 성공. GA4 권장 이벤트명 generate_lead 사용.
 */
export function trackLeadSubmit(inquiryType: string) {
  sendEvent('generate_lead', {
    inquiry_type: inquiryType,
    currency: 'KRW',
    value: 0, // 실제 매출이 매칭되면 GA4 측정 ID에서 별도 매핑
  });
}

/**
 * 무료 진단 신청 CTA — Consulting 도착지.
 */
export function trackRequestConsultation(location: string) {
  sendEvent('click_request_consultation', {
    cta_location: location,
  });
}

// =========================================================================
// ENGAGEMENT EVENTS — 사용자 관심·여정 추적
// =========================================================================

/**
 * Marblo 페이지로 향하는 CTA 클릭.
 */
export function trackExploreMarblo(location: string) {
  sendEvent('click_explore_marblo', {
    cta_location: location,
  });
}

/**
 * Hypemarc.AI 얼리액세스 등록 CTA.
 */
export function trackEarlyAccess(product: string, location: string) {
  sendEvent('click_early_access', {
    product,
    cta_location: location,
  });
}

/**
 * 사례 카드 클릭 (Case Studies 페이지).
 */
export function trackCaseView(caseId: string, industry?: string) {
  sendEvent('view_case_study', {
    case_id: caseId,
    industry: industry,
  });
}

/**
 * 블로그 포스트 페이지 진입.
 */
export function trackBlogRead(postSlug: string, category?: string) {
  sendEvent('view_blog_post', {
    post_slug: postSlug,
    category,
  });
}

/**
 * 외부 도메인 링크 클릭 (메일, 외부 사이트 등).
 */
export function trackOutboundClick(url: string, location: string) {
  sendEvent('click_outbound', {
    outbound_url: url,
    cta_location: location,
  });
}

/**
 * 다운로드 리소스 클릭 (PDF, 이미지 등).
 */
export function trackDownloadClick(resourceName: string, location: string) {
  sendEvent('click_download', {
    resource_name: resourceName,
    cta_location: location,
  });
}

/**
 * 데모 영상 재생.
 */
export function trackDemoView(demoType: string) {
  sendEvent('view_demo', {
    demo_type: demoType,
  });
}

/**
 * 언어 전환 (KO ↔ EN).
 */
export function trackLangToggle(fromLang: string, toLang: string) {
  sendEvent('lang_toggle', {
    from_lang: fromLang,
    to_lang: toLang,
  });
}

// =========================================================================
// LEGACY — kept for backward compatibility, will route to new events
// =========================================================================

/**
 * @deprecated use trackContactClick / trackExploreMarblo / trackRequestConsultation
 * Generic CTA click — routes to the right new event when possible.
 */
export function trackCtaClick(ctaName: string, location: string) {
  const name = ctaName.toLowerCase();
  if (name.includes('contact') || name === 'inquiry' || name === '문의') {
    trackContactClick(location, ctaName);
    return;
  }
  if (name.includes('marblo') || name === 'explore_marblo') {
    trackExploreMarblo(location);
    return;
  }
  if (name.includes('consult') || name.includes('diagnostic')) {
    trackRequestConsultation(location);
    return;
  }
  // Fallback for any uncategorized CTA.
  sendEvent('cta_click', {
    cta_name: ctaName,
    cta_location: location,
  });
}
