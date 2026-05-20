# GA4 풀 태깅 가이드 — Hypemarc Website

> 이 문서는 사이트에 적용된 GA4 이벤트 일람표와 GA4 콘솔에서 전환 마킹·확인하는 절차를 정리합니다.
> 사용자가 GA4 속성을 만들고 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 환경변수만 채우면 모든 이벤트가 자동 수집됩니다.

---

## 1. 사이트 작동 흐름

```
사용자 → 페이지 진입 → GoogleAnalytics.tsx 가 gtag.js 로드
                  → 환경변수 NEXT_PUBLIC_GA4_MEASUREMENT_ID 가 있으면 추적 활성
                  → 환경변수가 비어있으면 모든 sendEvent() 가 no-op (안전)

사용자 → 버튼·링크 클릭 → onClick 핸들러가 lib/gtag.ts 의 헬퍼 호출
                     → window.gtag('event', 'event_name', params) 전송
                     → GA4 실시간 보고서에 즉시 반영
```

**핵심 파일:**
- `lib/gtag.ts` — 모든 이벤트의 single source of truth (헬퍼 함수 + 이름 정의)
- `components/GoogleAnalytics.tsx` — gtag.js 스크립트 로드 + 자동 pageview

---

## 2. 이벤트 일람표

### 🎯 전환 (Key Event 마킹 — 단 1개)

> Hypemarc는 **실제 리드만 전환으로 카운트**합니다. 폼이 서버에 성공적으로 도달한 경우에만 발생 (클릭만 하고 검증 실패한 경우는 미포함). 광고 ROAS 계산을 정확하게 하기 위함.

| 이벤트명 | 설명 | 파라미터 | 발생 위치 |
|---|---|---|---|
| **`generate_lead`** | 문의 폼 제출 성공 — 유일한 전환 이벤트 | `inquiry_type`, `currency`, `value` | ContactForm (홈 + /contact 페이지), API 200 응답 후 호출 |

**GA4 콘솔 설정:**
1. **관리 → 데이터 표시 → 이벤트**
2. `generate_lead` 찾기 → **키 이벤트로 표시** 토글 ON
3. 그 외 이벤트는 **키 이벤트 OFF** 유지 (전환 아님)

### 📊 인게이지먼트 이벤트 (전환 아님 — 사용자 여정 분석용)

> 이 이벤트들은 키 이벤트로 마킹하지 **않습니다**. 단순 클릭은 아직 리드가 아니므로 광고·매출 지표를 왜곡시킬 수 있습니다. 단, 깔때기(funnel) 분석·이탈 분석엔 매우 유용합니다.

| 이벤트명 | 설명 | 파라미터 | 발생 위치 |
|---|---|---|---|
| `click_contact_us` | 문의 페이지·폼·CTA로 향하는 클릭 (여정 시작점) | `cta_location`, `cta_label` | Header(데스크/모바일), Marblo Hero/CTA |
| `click_request_consultation` | "무료 진단 신청" CTA 클릭 (Consulting 도착지) | `cta_location` | Hero, Consulting Hero/CTA, Cases CTA, Marblo Hero/CTA |
| `click_explore_marblo` | Marblo 페이지로 향하는 CTA | `cta_location` | Hero, SolutionCards, VideoSection, Consulting Hero, Cases CTA |
| `click_solution_card` | 홈 솔루션 카드 클릭 (marblo 외) | `card`, `cta_location` | SolutionCards |
| `click_early_access` | Hypemarc.AI 얼리액세스 등록 | `product`, `cta_location` | NextProduct (홈 하단 티저) |
| `view_blog_post` | 블로그 포스트 페이지 진입 | `post_slug`, `category` | BlogPostContent (useEffect) |
| `click_blog_card` | 블로그 인덱스에서 카드 클릭 | `post_slug`, `category`, `cta_location` | BlogList |
| `view_case_study` | 사례 카드 클릭/노출 | `case_id`, `industry` | (CaseCard, 후속 작업) |
| `click_outbound` | 외부 도메인 링크 클릭 (mailto, 외부 사이트) | `outbound_url`, `cta_location` | Consulting CTA (mailto), 기타 외부 링크 |
| `click_download` | 리소스 다운로드 (PDF, 이미지 등) | `resource_name`, `cta_location` | (필요 시 추가) |
| `view_demo` | 데모 영상 재생 | `demo_type` | HypemarcAIHero (legacy) |
| `lang_toggle` | 언어 전환 (KO ↔ EN) | `from_lang`, `to_lang` | Header 데스크/모바일 |

### ⚙️ GA4 자동 수집 (향상된 측정 ON 필수)

코드 변경 없이 GA4 콘솔의 **향상된 측정** 옵션만 켜면 자동 수집:

| 이벤트명 | 설명 |
|---|---|
| `page_view` | 페이지 진입 (자동) |
| `scroll` | 스크롤 깊이 90% 도달 (자동) |
| `click` | 이탈(outbound) 클릭 |
| `file_download` | PDF·DOCX 등 파일 다운로드 |
| `video_*` | YouTube 임베드 재생/완료 |
| `site_search` | 사이트 검색 (검색 파라미터 매칭) |

> Hypemarc 사이트는 사이트 검색이 없으므로 site_search 는 비활성으로 둬도 무방.

---

## 3. GA4 설정 절차 (사용자가 직접)

### 3-1. 속성 생성

1. https://analytics.google.com → **관리 → 속성 만들기**
2. 속성 이름: `Hypemarc Website` / 시간대: 대한민국 / 통화: 대한민국 원
3. **데이터 수집 → 웹** → URL `https://hypemarc.com` → 데이터 스트림 생성
4. 측정 ID(`G-XXXXXXXXXX`) 복사

### 3-2. 환경변수 등록

Vercel 대시보드 → 프로젝트 → **Settings → Environment Variables**:
```
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

→ 재배포 (Deployments → Redeploy)

### 3-3. 향상된 측정 ON 확인

데이터 스트림 설정 → **향상된 측정** 섹션 → 모든 항목 ON:
- [x] 페이지 조회수
- [x] 스크롤
- [x] 이탈 클릭
- [x] 사이트 검색 (Hypemarc는 미사용이지만 ON 유지)
- [x] 동영상 참여
- [x] 파일 다운로드

### 3-4. 키 이벤트 마킹

배포 후 24-48시간 내에 이벤트가 GA4에 처음 등장합니다. 그 후:

1. **관리 → 데이터 표시 → 이벤트** 진입
2. **`generate_lead`** 이벤트 찾기 → **키 이벤트로 표시** 토글 **ON**
3. 그 외 이벤트는 모두 **OFF 유지** (단순 클릭은 전환 아님)

`generate_lead` 하나만 GA4의 *전환* 으로 카운트됩니다. 광고 픽셀·ROAS 계산이 실제 리드 기준으로 정확하게 잡힙니다.

**왜 click_contact_us 는 전환이 아닌가?**
사용자가 "문의" 버튼을 눌렀다고 해서 실제 폼을 작성한 건 아닙니다. 폼 페이지에 들어와서 그냥 닫고 나가는 경우가 50% 이상. 진짜 비즈니스 가치는 *완성된 폼 제출* 입니다. 단, click_contact_us 는 **깔때기 분석**(어디서 이탈하는지)에 매우 유용하므로 인게이지먼트로 계속 추적합니다.

### 3-5. 잘 작동하는지 확인

**디버그 뷰** (실시간):
1. Chrome 확장 [Google Analytics Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger) 설치
2. 사이트 방문 + 버튼 클릭
3. GA4 콘솔 → **관리 → 디버그 뷰** 에서 이벤트가 실시간으로 들어오는지 확인

**실시간 보고서:**
- GA4 콘솔 → **보고서 → 실시간** → 30초 내 이벤트 카운트 확인

---

## 4. 새 이벤트 추가 절차 (개발자용)

### 4-1. lib/gtag.ts 에 헬퍼 함수 추가

```ts
export function trackNewEvent(label: string, location: string) {
  sendEvent('event_name_in_snake_case', {
    label,
    cta_location: location,
  });
}
```

### 4-2. 컴포넌트에서 호출

```tsx
import { trackNewEvent } from '@/lib/gtag';

<Link onClick={() => trackNewEvent('value', 'page-section')}>
```

### 4-3. 본 문서의 이벤트 일람표에 등재

새 이벤트는 반드시 이 문서 §2 표에 추가 — 그래야 GA4 콘솔 셋업할 때 키 이벤트 마킹 누락이 없음.

---

## 5. 명명 규칙 (GA4 베스트 프랙티스)

- **snake_case** 만 사용 (camelCase, PascalCase 금지)
- **동사 우선** — `click_xxx`, `view_xxx`, `generate_xxx`
- **이벤트명 길이** ≤ 40자
- **파라미터 키 길이** ≤ 40자 / **값** ≤ 100자
- **GA4 권장 이벤트명**을 가능한 한 사용:
  - `generate_lead`, `sign_up`, `purchase`, `view_item`, `select_item`
  - 풀 목록: https://support.google.com/analytics/answer/9267735

---

## 6. 트러블슈팅

### 이벤트가 GA4에 안 나타남
1. `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 환경변수가 Vercel에 등록됐는지
2. 빌드가 환경변수 변경 후 다시 됐는지 (Redeploy)
3. 브라우저 콘솔에서 `window.gtag` 가 정의돼 있는지 (`typeof window.gtag === 'function'`)
4. 광고 차단기·개인정보 보호 확장이 gtag.js 를 차단하고 있는지

### 디버그 뷰엔 보이는데 보고서엔 안 보임
- GA4 표준 보고서는 24-48시간 지연. 디버그 뷰·실시간 보고서로 우선 확인.

### 이벤트는 들어오는데 키 이벤트로 안 잡힘
- §3-4 절차로 콘솔에서 수동 마킹 필요. 자동 안 됨.

---

## 7. 향후 작업 (현재 범위 외)

- **사례 카드 노출(impression) 추적** — IntersectionObserver 사용 → `view_case_study`
- **블로그 글 읽기 깊이 추적** — 30%/60%/90% 스크롤 시점별 이벤트
- **폼 시작 이벤트** — 사용자가 폼 첫 필드에 포커스했을 때 (`form_start`)
- **본 패턴을 범용 GA4 풀태깅 스킬로 추출** — `/skills/ga4-full-tagging/` 형태로 재사용 가능한 템플릿화

---

## 8. 참고 자료

- [GA4 권장 이벤트](https://support.google.com/analytics/answer/9267735)
- [GA4 자동 수집 이벤트](https://support.google.com/analytics/answer/9234069)
- [GA4 향상된 측정](https://support.google.com/analytics/answer/9216061)
- [gtag.js 레퍼런스](https://developers.google.com/tag-platform/gtagjs/reference)
