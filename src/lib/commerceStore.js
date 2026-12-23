// OneThree Commerce, Escrow, Two-Sided Subscription & Boost Engine
// Hybrid persistence: instant localStorage + optional Express backend sync (works 100% standalone on any host!)

const STATE_KEY = 'onethree_commerce_state_v3'

export const BUYER_PLANS = [
  {
    id: 'free',
    name: 'Basic',
    nameKr: '베이직 (무료)',
    priceKrw: 0,
    period: '영구 무료',
    badge: 'STANDARD',
    accent: 'slate',
    perks: [
      '전국 검증 매물 지도 탐색 & 6개국어 번역',
      '기본 방문 예약 및 방 3개 비교하기',
      '표준 에스크로 안심결제 (수수료 1.5%)'
    ]
  },
  {
    id: 'prime',
    name: 'OneThree Prime',
    nameKr: '원쓰리 프라임',
    priceKrw: 19900,
    period: '월 구독',
    badge: 'POPULAR',
    accent: 'teal',
    perks: [
      '💎 VIP 시크릿·급매 매물 24시간 선공개 무제한 열람',
      '🛡️ AI 등기부·전세사기 위험도 & 적정가 정밀 리포트 무제한',
      '⚡ 우선 방문 예약(Fast-Track) & 매물 24시간 우선 홀드',
      '💰 에스크로 안전결제 수수료 50% 할인 + 중개수수료 30% 쿠폰'
    ]
  },
  {
    id: 'black',
    name: 'Concierge Black',
    nameKr: '컨시어지 블랙',
    priceKrw: 49900,
    period: '월 구독',
    badge: 'WORLD #1 VIP',
    accent: 'amber',
    perks: [
      '👑 Prime 모든 혜택 + 미공개 하이엔드 오프마켓 매물 독점 열람',
      '⚖️ 전담 다국어 중개사 1:1 동행 & 변호사 검토 특약 패키지',
      '🔒 에스크로 안전결제 수수료 100% 전액 면제',
      '✈️ 공항 픽업·ARC 전입신고·보증보험 가입 원스톱 대행'
    ]
  }
]

export const BUYER_PASSES = [
  {
    id: 'vip_48h',
    title: 'VIP 시크릿 매물 48시간 열람 패스',
    subtitle: '구독 없이 급매·VIP 전용 매물을 48시간 동안 모두 열람',
    priceKrw: 4900,
    badge: '단건 결제',
    icon: 'crown'
  },
  {
    id: 'ai_report_pack',
    title: 'AI 등기부·전세사기 정밀진단 패스',
    subtitle: '근저당·전세가율·시세 대비 적정가 심층 리포트 즉시 잠금해제',
    priceKrw: 3900,
    badge: '안심 진단',
    icon: 'shield'
  },
  {
    id: 'priority_hold',
    title: '우선 방문 · 계약 선점 패스',
    subtitle: '인기 매물 최우선 투어 배정 & 중개사 10분 내 응답 보장',
    priceKrw: 9900,
    badge: 'FAST TRACK',
    icon: 'zap'
  }
]

export const SELLER_PLANS = [
  {
    id: 'seller_free',
    name: 'Host Basic',
    nameKr: '기본 파트너 (무료)',
    priceKrw: 0,
    period: '영구 무료',
    badge: 'FREE',
    accent: 'slate',
    perks: [
      '일반 매물 무제한 등록 및 기본 지도 노출',
      '외국인 방문 예약 수신 및 상태 관리',
      '기본 6개국어 자동 번역 지원'
    ]
  },
  {
    id: 'seller_pro',
    name: 'Partner Pro',
    nameKr: '파트너 프로 중개',
    priceKrw: 39000,
    period: '월 구독',
    badge: 'BEST ROI',
    accent: 'teal',
    perks: [
      '🚀 매월 추천 상위노출 부스트 크레딧 3회 무료 제공',
      '✅ 공식 프리미엄 인증 마크 & 조회수 3.1배 노출 부스트',
      '📊 실시간 조회·찜·에스크로 전환율 애널리틱스 대시보드',
      '⚡ 에스크로 계약금 당일 익스프레스 정산'
    ]
  },
  {
    id: 'seller_enterprise',
    name: 'Global Agency VIP',
    nameKr: '글로벌 에이전시 VIP',
    priceKrw: 99000,
    period: '월 구독',
    badge: 'ENTERPRISE',
    accent: 'amber',
    perks: [
      '👑 SUPER TOP 최상단 고정 슬롯 월 5건 + 무제한 추천 노출',
      '🌟 메인 지도 골드 크라운 핀 & 검색 결과 1순위 우선 배치',
      '🤝 고예산 외국인 VIP 바이어 매칭 알림 최우선 발송',
      '💼 전자계약 무제한 & 에스크로 정산 수수료 0%'
    ]
  }
]

export const LISTING_BOOST_PRODUCTS = [
  {
    id: 'featured',
    tier: 'featured',
    title: '⚡ 추천 상위노출 부스트 (7일)',
    desc: '일반 매물 상단 고정 + 에메랄드 추천 배지 + 지도 강조 핀 (조회수 평균 2.6배)',
    priceKrw: 19000,
    days: 7,
    multiplier: '2.6x'
  },
  {
    id: 'super_top',
    tier: 'super_top',
    title: '👑 SUPER TOP 최상단 1순위 고정 (14일)',
    desc: '검색·지도 최최상단 1순위 + 골드 프리미엄 카드 + 골드 크라운 핀 (조회수 평균 4.8배)',
    priceKrw: 49000,
    days: 14,
    multiplier: '4.8x'
  },
  {
    id: 'vip_badge',
    tier: 'vip_verified',
    title: '🛡️ 안심 등기인증 + VIP 마크 부착 (30일)',
    desc: '등기부 무결성 인증 배지 부여 + AI 안전점수 97점 보증 + 에스크로 즉시계약 활성화',
    priceKrw: 29000,
    days: 30,
    multiplier: '3.2x'
  }
]

export const PAYMENT_METHODS = [
  { id: 'card', label: '신용 / 체크카드', sub: '국내 모든 카드 · 즉시 승인' },
  { id: 'tosspay', label: '토스페이 / 카카오페이', sub: '간편 원클릭 결제' },
  { id: 'global_card', label: 'Global Visa / Mastercard / Apple Pay', sub: '해외 발급 카드 · USD/EUR 지원' },
  { id: 'escrow_bank', label: 'OneThree 에스크로 안심계좌', sub: '입주 확인 전까지 원금 100% 보호' }
]

const DEFAULT_STATE = {
  buyerPlan: 'free',
  buyerPasses: [], // ['vip_48h', 'ai_report_pack', 'priority_hold']
  sellerPlan: 'seller_free',
  boostedListings: {
    'seoul-gangnam-01': { tier: 'super_top', expiresAt: '2027-01-31', boostedAt: '2026-12-20' },
    'seoul-hongdae-01': { tier: 'featured', expiresAt: '2027-01-20', boostedAt: '2026-12-21' },
    'busan-haundae-01': { tier: 'featured', expiresAt: '2027-01-25', boostedAt: '2026-12-22' }
  },
  deals: [],
  payments: []
}

export function loadCommerceState() {
  try {
    const raw = localStorage.getItem(STATE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_STATE,
      ...parsed,
      boostedListings: {
        ...DEFAULT_STATE.boostedListings,
        ...(parsed.boostedListings || {})
      },
      buyerPasses: Array.isArray(parsed.buyerPasses) ? parsed.buyerPasses : [],
      deals: Array.isArray(parsed.deals) ? parsed.deals : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : []
    }
  } catch {
    return { ...DEFAULT_STATE }
  }
}

export function saveCommerceState(state) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

export function hasVipListingAccess(state) {
  if (!state) return false
  return (
    state.buyerPlan === 'prime' ||
    state.buyerPlan === 'black' ||
    state.buyerPasses?.includes('vip_48h')
  )
}

export function hasAiReportAccess(state) {
  if (!state) return false
  return (
    state.buyerPlan === 'prime' ||
    state.buyerPlan === 'black' ||
    state.buyerPasses?.includes('ai_report_pack')
  )
}

export function getEscrowFeeRate(state) {
  if (!state) return 0.015
  if (state.buyerPlan === 'black') return 0
  if (state.buyerPlan === 'prime') return 0.0075
  return 0.015
}

export function getListingBoostTier(listing, commerceState) {
  const override = commerceState?.boostedListings?.[String(listing?.id)]?.tier
  if (override) return override
  return listing?.boostTier || 'none'
}

export function getBoostRankScore(tier) {
  if (tier === 'super_top') return 3
  if (tier === 'featured' || tier === 'vip_verified') return 2
  return 1
}

export function generateTxId(prefix = 'OTX') {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `${prefix}-${Date.now().toString().slice(-6)}-${rand}`
}

// Optional non-blocking sync with Express server when deployed full-stack
export async function syncCommerceRecordToServer(endpoint, payload) {
  try {
    await fetch(`/api/commerce/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } catch {
    // Static/offline mode works cleanly via localStorage without error
  }
}
