# GA4 풀태깅 스킬

> Next.js 14+ App Router 프로젝트에 **5분 안에** Google Analytics 4 (GA4) 풀 셋업을 박아주는 Claude Code 스킬 + 드롭인 템플릿.

표준 이벤트 헬퍼 12+ 개, 자동 페이지뷰 추적, 환경변수 없을 때 안전 no-op, 그리고 *제대로 된 가이드 문서*까지 한 번에 들어갑니다.

실제 운영 사이트 [Hypemarc Website](https://www.hypemarc.com) 에서 검증한 패턴을 그대로 추출했습니다.

🇺🇸 English version: [README_EN.md](./README_EN.md)

---

## 무엇이 들어있나

```
ga4-full-tagging-skill/
├── README.md                              ← 지금 보고 계신 파일
├── README_EN.md                           ← 영어 버전
├── SKILL.md                               ← Claude Code 스킬 정의
├── templates/
│   ├── lib/gtag.ts                        ← 모든 이벤트의 단일 소스
│   ├── components/GoogleAnalytics.tsx     ← gtag.js 로더 + 자동 페이지뷰
│   └── docs/GA4_TAGGING_GUIDE.md          ← 사용·측정 가이드
├── examples/
│   ├── README.md                          ← 사용 예시 안내
│   └── component-examples.tsx             ← 컴포넌트 호출 패턴 모음
└── LICENSE                                ← MIT
```

---

## 왜 이 스킬을 쓰나

| 스킬 없이 | 스킬 사용 시 |
|---|---|
| `gtag('event', ...)` 호출이 컴포넌트마다 흩어짐 | `lib/gtag.ts` 한 곳에서 관리 — 리팩토링 한 번에 |
| 이벤트명이 일관성 없음 (camelCase, snake_case, 혼합) | GA4 표준 snake_case 자동 강제 |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 없으면 런타임 에러 | 환경변수 비어있어도 자동 no-op — 사이트 멀쩡 |
| 프로젝트마다 이벤트 카탈로그 다시 정의 | 12+ 표준 이벤트 즉시 사용 가능 (문의, 리드, 블로그, 사례 등) |
| 신규 개발자가 어떤 이벤트를 키 이벤트로 마킹할지 모름 | `docs/GA4_TAGGING_GUIDE.md` 가 전환 표·셋업 체크리스트 제공 |

---

## 빠른 시작 (수동 설치)

### 1. 템플릿을 Next.js 프로젝트로 복사

```bash
cp templates/lib/gtag.ts             your-project/lib/gtag.ts
cp templates/components/GoogleAnalytics.tsx  your-project/components/GoogleAnalytics.tsx
cp templates/docs/GA4_TAGGING_GUIDE.md       your-project/docs/GA4_TAGGING_GUIDE.md
```

### 2. 루트 레이아웃에 `GoogleAnalytics` 마운트

```tsx
// app/layout.tsx (또는 app/[locale]/layout.tsx)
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

### 3. 환경변수 추가

```bash
# .env.local
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

> 환경변수가 비어있어도 **모든 것이 깔끔하게 no-op** 됩니다. 런타임 에러 없음, 콘솔 경고 없음.

### 4. 컴포넌트에서 헬퍼 호출

```tsx
import { trackContactClick, trackLeadSubmit } from '@/lib/gtag';

<Link onClick={() => trackContactClick('header')}>문의하기</Link>

// 폼 제출 성공 후:
trackLeadSubmit('demo_request');
```

### 5. 끝

배포 후 **GA4 → 관리 → 이벤트** 에서 `generate_lead` 를 *키 이벤트로 마킹* 만 하면 됩니다. 그게 GA4 콘솔에서 할 유일한 수동 작업이에요.

---

## Claude Code 스킬로 사용하기

`~/.claude/skills/ga4-full-tagging/` 에 스킬을 설치했다면:

```
You: /ga4-full-tagging
Claude: Next.js 프로젝트에 GA4 풀태깅을 추가하겠습니다. 프로젝트 루트 위치는?
You: ./
Claude: [lib/gtag.ts, components/GoogleAnalytics.tsx, docs/GA4_TAGGING_GUIDE.md 생성]
       완료. .env.local 에 NEXT_PUBLIC_GA4_MEASUREMENT_ID 추가 후 배포하세요.
```

---

## 이벤트 카탈로그 (기본 제공)

### 전환 후보 — GA4에서 키 이벤트 마킹 권장

| 헬퍼 | 이벤트명 | 발생 시점 |
|---|---|---|
| `trackLeadSubmit(inquiryType)` | `generate_lead` | 문의 폼 제출 성공 (서버 2xx 응답) |
| `trackContactClick(location)` | `click_contact_us` | 문의 페이지·폼·CTA 로 향하는 모든 클릭 |
| `trackRequestConsultation(location)` | `click_request_consultation` | "무료 상담 신청" / "진단 예약" 버튼 |

### 인게이지먼트 (추적은 하되 전환은 아님)

| 헬퍼 | 이벤트명 | 발생 시점 |
|---|---|---|
| `trackExploreMarblo(location)` | `click_explore_marblo` | 본인 제품 CTA로 바꿔서 사용 |
| `trackEarlyAccess(product, location)` | `click_early_access` | 베타 가입·대기명단 클릭 |
| `trackCaseView(caseId, industry)` | `view_case_study` | 사례 카드 클릭 |
| `trackBlogRead(slug, category)` | `view_blog_post` | 블로그 글 페이지 진입 |
| `trackOutboundClick(url, location)` | `click_outbound` | 외부 링크 (mailto:, 외부 사이트) |
| `trackDownloadClick(name, location)` | `click_download` | PDF, ZIP 등 다운로드 |
| `trackDemoView(demoType)` | `view_demo` | 영상 재생, 데모 모달 열기 |
| `trackLangToggle(from, to)` | `lang_toggle` | i18n 언어 전환 |
| `sendEvent(name, params)` | `<name>` | 일반 — 커스텀 이벤트용 |

### 자동 수집 (GA4 향상된 측정 — 코드 불필요)

GA4 → 관리 → 데이터 스트림 → 향상된 측정 토글:
- `page_view`, `scroll` (90%), `click` (외부), `file_download`, `video_*`, `site_search`

---

## 본인 프로젝트에 맞게 커스터마이징

이 헬퍼들은 **"기본은 컨벤션, 변경은 교체"** 원칙으로 정리됐어요. 다음을 권장:

1. `sendEvent`, `pageview`, `GA_MEASUREMENT_ID` export 는 그대로 유지 (코어)
2. 제품별 헬퍼 (`trackExploreMarblo`, `trackEarlyAccess`) 는 본인 제품명으로 교체
3. 새 헬퍼 추가는 같은 패턴 따르기

예시 — 새 이벤트 추가:

```ts
// 본인 lib/gtag.ts 에 추가
export function trackPricingView(plan: string) {
  sendEvent('view_pricing', {
    plan_name: plan,
  });
}
```

그리고 `docs/GA4_TAGGING_GUIDE.md` 의 이벤트 카탈로그 섹션에 등재하는 것도 잊지 마세요.

---

## 이커머스 확장 (예시)

이커머스 사이트라면 GA4 권장 이커머스 이벤트 4개를 추가하세요:

```ts
export function trackViewItem(item: { id: string; name: string; price: number }) {
  sendEvent('view_item', {
    items: [{ item_id: item.id, item_name: item.name, price: item.price }],
    currency: 'KRW',
    value: item.price,
  });
}

export function trackAddToCart(item, quantity = 1) {
  sendEvent('add_to_cart', {
    items: [{ item_id: item.id, item_name: item.name, quantity, price: item.price }],
    currency: 'KRW',
    value: item.price * quantity,
  });
}

export function trackBeginCheckout(items, total) {
  sendEvent('begin_checkout', { items, currency: 'KRW', value: total });
}

export function trackPurchase(orderId: string, items, total) {
  sendEvent('purchase', {
    transaction_id: orderId,
    items,
    currency: 'KRW',
    value: total,
  });
}
```

`purchase` 를 **키 이벤트로 마킹**하면 Google Ads ROAS 측정이 즉시 시작됩니다.

---

## 명명 규칙 (GA4 모범 사례)

- **snake_case** 만 사용 — camelCase 금지
- **동사 우선** — `click_xxx`, `view_xxx`, `generate_xxx`, `submit_xxx`
- **GA4 권장 이벤트명** 가능한 한 사용:
  - `generate_lead`, `sign_up`, `purchase`, `view_item`, `select_item`
  - 전체 목록: https://support.google.com/analytics/answer/9267735

- **파라미터 키**: 40자 이내, lowercase snake_case
- **파라미터 값**: 100자 이내

---

## 안전 보장

| 시나리오 | 동작 |
|---|---|
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 비어있음 | 모든 `sendEvent` 호출 자동 no-op. 에러 없음. 사이트 정상. |
| `window.gtag` 정의 안 됨 (스크립트 로드 실패) | `sendEvent` 가 안전하게 스킵 |
| 파라미터 값이 `undefined` | 전송 전 자동 제거 (GA4 가 undefined 거부함) |
| SSR (서버 사이드 렌더링) | 헬퍼는 클라이언트 전용 — SSR 충돌 없음 |

---

## 의도적으로 *포함 안 함* (스코프 명확)

- ❌ Google Tag Manager (GTM) — **gtag.js 직접 방식**. 코드 중심 팀에 더 적합하고 단순
- ❌ 서버 사이드 GA4 (Measurement Protocol v2) — 별도 영역
- ❌ 커스텀 차원 *생성* (GA4 콘솔에서 1회 등록 필요)
- ❌ 이커머스 purchase 이벤트 기본 포함 — 프로젝트별 추가 (위 가이드 참조)

---

## 버전 정보

- **v1.0** (2026-05) — Hypemarc Website 에서 첫 추출
- 대상: Next.js 14+ (App Router) + TypeScript

---

## 관련 스킬

- **SEO/GEO 풀태깅 스킬** — [seo-geo-skill](https://github.com/melocream/seo-geo-skill) 와 함께 쓰면 *분석 + 검색* 완전한 기반 구성.

---

## 라이선스

MIT. 상업·개인 프로젝트 모두 자유롭게 사용 가능.
