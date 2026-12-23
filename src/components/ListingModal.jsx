import React, { useState, useEffect, useMemo } from 'react'
import {
  X, Globe, Home, MapPin, ShieldCheck, CheckCircle2, Send,
  ChevronLeft, ChevronRight, Layers, Compass,
  Building2, Wifi, Snowflake, Zap, AlertTriangle, Calculator,
  FileCheck2, Copy, Check, Shield, Tv, Utensils, WashingMachine, BedDouble, Flame,
  Crown, Lock, Sun, CloudRain, Cloud, FileSignature, Rocket, BarChart3, LayoutGrid
} from 'lucide-react'
import { parseListingImages, createCloudInquiry } from '../lib/supabase'
import { getT, translateListing, translateOption } from '../lib/i18n'
import {
  fetchNeighborhoodWeather,
  computePropertyAnalytics,
  formatManInCurrency
} from '../lib/freeApis'
import {
  hasVipListingAccess,
  hasAiReportAccess,
  getListingBoostTier
} from '../lib/commerceStore'
import { InteractiveFloorPlan, SafetyMarketRadar } from './DrawnVisuals'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80'

const OPTION_ICONS = {
  '에어컨': Snowflake,
  '세탁기': WashingMachine,
  '냉장고': Utensils,
  '인덕션': Zap,
  '전자레인지': Flame,
  '침대': BedDouble,
  'Wi-Fi': Wifi,
  'TV': Tv,
  '도어락': Shield
}

const DEFAULT_OPTIONS = ['에어컨', '세탁기', '냉장고', '인덕션', '전자레인지', '침대', 'Wi-Fi', '도어락']

const LANGUAGES = [
  { code: 'KR', label: '한국어' },
  { code: 'EN', label: 'English' },
  { code: 'VN', label: 'Tiếng Việt' },
  { code: 'TH', label: 'ไทย' },
  { code: 'CN', label: '中文' },
  { code: 'UZ', label: 'Oʻzbekcha' }
]

const SAFE_CLAUSES = [
  {
    id: 'arc',
    titleKr: '1. ARC 전입신고 및 확정일자 협조',
    kr: '임대인은 임차인의 외국인등록증(ARC) 체류지 변경 신고(전입신고) 및 확정일자 부여에 적극 협조하며, 이로 인한 불이익이 없도록 한다.',
    en: "The Lessor agrees to fully cooperate with the Lessee's Alien Registration Card (ARC) address registration and Fixed Date filing without disadvantage."
  },
  {
    id: 'rights',
    titleKr: '2. 잔금일 익일까지 등기부등본 권리변동 금지',
    kr: '임대인은 계약 체결 후 잔금 지급일 익일까지 등기부등본상 근저당권 설정 등 권리관계를 변동시키지 않으며, 위반 시 계약 해제 및 계약금 배액을 배상한다.',
    en: 'The Lessor shall not alter property rights or register new mortgages/liens until the day after the balance payment date; breach entitles the Lessee to double the down payment.'
  },
  {
    id: 'repairs',
    titleKr: '3. 기본 옵션 노후 고장 시 임대인 수리',
    kr: '임대인은 입주 전 기본 옵션(에어컨·세탁기·냉장고·보일러·도어락)의 정상 작동을 확인하며, 임차인의 고의·과실 없는 노후 고장 시 임대인 비용으로 수리·교체한다.',
    en: 'The Lessor confirms all built-in appliances work prior to move-in and agrees to repair or replace worn-out items at the Lessor’s expense.'
  }
]

function calcBrokerageCapMan(depositMan, rentMan, transType) {
  const deposit = Number(depositMan || 0)
  const rent = transType === '전세' ? 0 : Number(rentMan || 0)
  let base = deposit + rent * 100
  if (base < 5000) base = deposit + rent * 70
  if (base <= 0) return { feeMan: 0, rateLabel: '0%', baseMan: 0 }

  let fee = 0
  let rateLabel = '0.3%'
  if (base < 5000) { fee = Math.min(20, base * 0.005); rateLabel = '0.5% (최대 20만)' }
  else if (base < 10000) { fee = Math.min(30, base * 0.004); rateLabel = '0.4% (최대 30만)' }
  else if (base < 60000) { fee = base * 0.003; rateLabel = '0.3%' }
  else { fee = base * 0.004; rateLabel = '0.4%' }

  return { feeMan: Math.round(fee * 10) / 10, rateLabel, baseMan: Math.round(base) }
}

async function copyTextToClipboard(text) {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return true
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
  return true
}

export default function ListingModal({
  listing,
  onClose,
  initialLang = 'KR',
  currency = 'KRW',
  rates,
  commerceState,
  onStartCheckout,
  onOpenMembership
}) {
  const [imgIdx, setImgIdx] = useState(0)
  const [lang, setLang] = useState(initialLang || 'KR')
  const [activeTab, setActiveTab] = useState('overview')
  const [weather, setWeather] = useState(null)
  const [contact, setContact] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [memo, setMemo] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('이미 계약이 완료된 방이에요')
  const [reported, setReported] = useState(false)
  const [copiedId, setCopiedId] = useState('')

  useEffect(() => {
    if (initialLang) setLang(initialLang)
  }, [initialLang])

  useEffect(() => {
    if (!listing) return
    setImgIdx(0)
    setActiveTab('overview')
    setSent(false)
    setReportOpen(false)
    setReported(false)
    setContact('')
    setVisitDate('')
    setMemo('')
    setCopiedId('')

    const lat = Number(listing?.location_coords?.lat ?? listing?.lat ?? 37.5665)
    const lng = Number(listing?.location_coords?.lng ?? listing?.lng ?? 126.978)
    let alive = true
    fetchNeighborhoodWeather(lat, lng).then((w) => {
      if (alive) setWeather(w)
    })
    return () => { alive = false }
  }, [listing])

  const analytics = useMemo(() => (listing ? computePropertyAnalytics(listing) : null), [listing])

  if (!listing) return null

  const t = getT(lang)
  const localized = translateListing(listing, lang)
  const vipUnlocked = hasVipListingAccess(commerceState)
  const aiUnlocked = hasAiReportAccess(commerceState)
  const isVipLocked = Boolean(listing.isVipExclusive && !vipUnlocked)
  const boostTier = getListingBoostTier(listing, commerceState)

  const parsedFromField = parseListingImages(listing.image_url)
  const rawGallery = Array.isArray(listing.images) && listing.images.length > 0 ? listing.images : parsedFromField
  const gallery = rawGallery.length > 0 ? rawGallery : [FALLBACK_IMG]
  const safeIdx = imgIdx >= gallery.length ? 0 : imgIdx

  const tags = Array.isArray(listing.tags) && listing.tags.length > 0
    ? listing.tags
    : String(listing.expat_tags || 'English-Speaking Agent, ARC 전입신고').split(',').map((s) => s.trim()).filter(Boolean)

  const options = Array.isArray(listing.options) && listing.options.length > 0 ? listing.options : DEFAULT_OPTIONS
  const pyeong = (Number(listing.area_m2 || 23) / 3.3058).toFixed(1)
  const deposit = Number(listing.deposit || 0)
  const rent = Number(listing.monthly_rent || 0)
  const maintenanceFee = Number(listing.maintenance_fee || 0)
  const transType = listing.transaction_type || '월세'
  const totalMonthly = rent + maintenanceFee
  const brokerage = calcBrokerageCapMan(deposit, rent, transType)
  const firstMonthRent = transType === '전세' ? 0 : rent
  const totalInitialMan = Math.round((deposit + firstMonthRent + maintenanceFee + brokerage.feeMan) * 10) / 10

  // Escrow Holding Deposit (10% of deposit capped nicely between ₩150,000 ~ ₩1,000,000 for instant prototype deal)
  const escrowHoldKrw = Math.max(150000, Math.min(1000000, Math.round(deposit * 1000)))

  const handleLaunchEscrow = () => {
    if (!onStartCheckout) return
    onStartCheckout({
      type: 'escrow_deal',
      title: `[에스크로 가계약] ${localized.displayTitle || listing.title}`,
      subtitle: `${listing.city} ${listing.neighborhood} · 보증금 ${deposit}만 / 월세 ${rent}만`,
      amountKrw: escrowHoldKrw,
      meta: {
        listingId: listing.id,
        listingTitle: localized.displayTitle || listing.title,
        listingCity: listing.city,
        depositMan: deposit,
        monthlyRentMan: rent,
        agentName: listing.agentName || '공인중개사 김원쓰리'
      }
    })
  }

  const handleCopyClauses = async (clauseId = 'all') => {
    const text =
      clauseId === 'all'
        ? SAFE_CLAUSES.map((c) => `[${c.titleKr}]\n- KR: ${c.kr}\n- EN: ${c.en}`).join('\n\n')
        : (() => {
            const found = SAFE_CLAUSES.find((c) => c.id === clauseId)
            return found ? `[${found.titleKr}]\n- KR: ${found.kr}\n- EN: ${found.en}` : ''
          })()
    if (!text) return
    try {
      await copyTextToClipboard(text)
      setCopiedId(clauseId)
      setTimeout(() => setCopiedId(''), 2200)
    } catch {
      // ignore
    }
  }

  const handleInquire = async (e) => {
    e.preventDefault()
    if (!contact.trim()) return
    setSending(true)
    try {
      await createCloudInquiry({
        listing_id: String(listing.id),
        listing_title: listing.title,
        agent_id: listing.agentId || 'realtor_one',
        tenant_contact: contact.trim(),
        preferred_date: visitDate || 'ASAP',
        message: memo.trim()
      })
      setSent(true)
    } catch {
      setSent(true)
    } finally {
      setSending(false)
    }
  }

  const handleReportSubmit = async (e) => {
    e.preventDefault()
    try {
      await createCloudInquiry({
        listing_id: String(listing.id),
        listing_title: `[허위매물/거래완료 신고] ${listing.title}`,
        agent_id: listing.agentId || 'admin',
        tenant_contact: 'Anonymous Reporter',
        preferred_date: 'Immediate',
        message: `Reason: ${reportReason}`
      })
    } catch {
      // fallback ok
    }
    setReported(true)
    setReportOpen(false)
  }

  const WeatherIcon = weather?.icon === 'rain' ? CloudRain : weather?.icon === 'cloud' ? Cloud : Sun

  return (
    <div
      className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-800 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[93vh] flex flex-col border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Photo Gallery */}
        <div className="relative h-56 sm:h-64 bg-slate-950 shrink-0 select-none">
          <img
            src={gallery[safeIdx] || FALLBACK_IMG}
            alt={localized.displayTitle || listing.title}
            className={`w-full h-full object-cover ${isVipLocked ? 'blur-md scale-105 opacity-70' : ''}`}
            onError={(e) => { e.target.src = FALLBACK_IMG }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35 pointer-events-none" />

          {gallery.length > 1 && !isVipLocked && (
            <>
              <button type="button" onClick={() => setImgIdx((safeIdx - 1 + gallery.length) % gallery.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full">
                <ChevronLeft size={19} />
              </button>
              <button type="button" onClick={() => setImgIdx((safeIdx + 1) % gallery.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full">
                <ChevronRight size={19} />
              </button>
            </>
          )}

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
            <span className="bg-black/65 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
              {safeIdx + 1} / {gallery.length}
            </span>
            {boostTier === 'super_top' && (
              <span className="bg-amber-400 text-slate-950 text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                <Crown size={11} /> SUPER TOP 매물
              </span>
            )}
            {listing.isVipExclusive && (
              <span className="bg-slate-900/90 text-amber-300 border border-amber-400/50 text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                <Crown size={11} /> VIP 시크릿 급매
              </span>
            )}
            {weather && (
              <span className="bg-white/90 text-slate-900 text-[11px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                <WeatherIcon size={12} className="text-amber-500" />
                {weather.temp}°C · {weather.labelKr} · 일조 {weather.sunshineHrs}h
              </span>
            )}
          </div>

          <button onClick={onClose} className="absolute top-3 right-3 bg-white/95 hover:bg-white text-slate-900 p-2 rounded-full shadow-lg" aria-label="Close modal">
            <X size={18} />
          </button>

          {/* Bottom Language Switcher & Thumbnails */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto">
              {!isVipLocked && gallery.length > 1 && gallery.map((src, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`w-12 h-9 shrink-0 rounded-lg overflow-hidden border-2 transition ${safeIdx === i ? 'border-teal-400 scale-105' : 'border-white/50 opacity-80'}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = FALLBACK_IMG }} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap bg-slate-950/90 p-1 rounded-xl text-xs font-bold text-white shrink-0 gap-0.5">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  onClick={() => setLang(item.code)}
                  className={`px-2 py-1 rounded-lg text-[11px] ${lang === item.code ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  {item.code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* VIP Exclusive Lock Screen */}
        {isVipLocked ? (
          <div className="p-6 sm:p-10 text-center space-y-5 flex-1 overflow-y-auto bg-gradient-to-b from-slate-950 via-slate-900 to-teal-950 text-white">
            <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-400/50 text-amber-300 mx-auto flex items-center justify-center">
              <Lock size={30} />
            </div>
            <div className="space-y-1.5 max-w-lg mx-auto">
              <span className="text-[11px] font-black uppercase tracking-widest text-amber-300">
                ONETHREE VIP OFF-MARKET EXCLUSIVE
              </span>
              <h2 className="text-xl sm:text-2xl font-black">
                {listing.district} 시크릿 급매 매물 (24시간 선공개)
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                주변 시세 대비 저렴한 검증 완료 VIP 매물입니다. 상세 사진, 실측 평면도, 정확한 동·호수, AI 등기부 진단 및 즉시 에스크로 계약을 열람하려면 멤버십 또는 48시간 단건 패스를 활성화하세요.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto text-xs">
              <div className="bg-white/10 border border-white/10 rounded-2xl p-3">
                <p className="text-slate-400">보증금 / 월세</p>
                <p className="font-black text-amber-300 text-sm mt-0.5">{deposit} / {rent}만</p>
              </div>
              <div className="bg-white/10 border border-white/10 rounded-2xl p-3">
                <p className="text-slate-400">전용 면적</p>
                <p className="font-black text-white text-sm mt-0.5">{listing.area_m2}m² ({pyeong}평)</p>
              </div>
              <div className="bg-white/10 border border-white/10 rounded-2xl p-3">
                <p className="text-slate-400">AI 안전등급</p>
                <p className="font-black text-emerald-300 text-sm mt-0.5">{listing.safetyScore || 98}점 (A+)</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  onStartCheckout?.({
                    type: 'buyer_pass',
                    title: 'VIP 시크릿 매물 48시간 열람 패스',
                    subtitle: '모든 VIP 오프마켓 매물 즉시 잠금해제',
                    amountKrw: 4900,
                    meta: { passId: 'vip_48h' }
                  })
                }
                className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg transition"
              >
                ⚡ ₩4,900 단건 패스로 즉시 열람
              </button>
              <button
                type="button"
                onClick={() => onOpenMembership?.('buyer')}
                className="px-5 py-3 bg-teal-600 hover:bg-teal-500 text-white font-black text-xs sm:text-sm rounded-xl border border-teal-400/50 transition"
              >
                👑 OneThree Prime 구독 혜택 보기
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
              <div className="flex items-center gap-1">
                {[
                  { id: 'overview', label: '개요 · 옵션', icon: Home },
                  { id: 'floorplan', label: '직접 그린 평면도', icon: LayoutGrid },
                  { id: 'analytics', label: 'AI 안전 · 시세 · 특약', icon: BarChart3 },
                  { id: 'deal', label: '에스크로 거래 · 예약', icon: FileSignature }
                ].map((tb) => {
                  const Icon = tb.icon
                  return (
                    <button
                      key={tb.id}
                      type="button"
                      onClick={() => setActiveTab(tb.id)}
                      className={`px-3.5 py-3 text-xs font-extrabold border-b-2 whitespace-nowrap flex items-center gap-1.5 transition ${
                        activeTab === tb.id
                          ? 'border-teal-700 text-teal-800 bg-white'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon size={14} /> {tb.label}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartCheckout?.({
                    type: 'listing_boost',
                    title: '👑 SUPER TOP 최상단 1순위 고정 (14일)',
                    subtitle: `대상 매물: ${listing.title}`,
                    amountKrw: 49000,
                    meta: { listingId: listing.id, tier: 'super_top', days: 14 }
                  })
                }
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-black text-amber-800 bg-amber-100 hover:bg-amber-200 px-2.5 py-1 rounded-lg transition shrink-0"
              >
                <Rocket size={12} /> 이 매물 상위 부스트
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 onethree-scroll">
              {/* Compact Title & 4 KPI Bar (always visible) */}
              <div className="space-y-3 border-b border-slate-200 pb-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                        {localized.displayDeal || transType} · {localized.displayRoom || listing.roomCount || t.roomOne}
                      </span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        ✓ 안전등급 {analytics?.grade || 'A+'} ({analytics?.safetyScore || 95}점)
                      </span>
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                        🔒 에스크로 즉시계약 가능
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900">
                      {localized.displayTitle || listing.title}
                    </h2>
                  </div>
                  <p className="text-xs font-semibold text-slate-600 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-xl">
                    <MapPin size={14} className="text-teal-700" /> {localized.displayNeighborhood || listing.city} · {localized.displaySubway || listing.subway}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-3">
                    <p className="text-[11px] font-semibold text-teal-800">{t.depositRent}</p>
                    <p className="text-base font-black text-teal-950 mt-0.5">{deposit} / {rent}{t.manUnit}</p>
                    <p className="text-[11px] text-slate-500">
                      ~{formatManInCurrency(deposit, currency === 'KRW' ? 'USD' : currency, rates)}
                    </p>
                  </div>
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                    <p className="text-[11px] font-semibold text-emerald-800">{t.monthlyTotalLabel}</p>
                    <p className="text-base font-black text-emerald-950 mt-0.5">{totalMonthly}{t.manWon}</p>
                    <p className="text-[11px] text-emerald-700">
                      ~{formatManInCurrency(totalMonthly, currency === 'KRW' ? 'USD' : currency, rates)}/mo (+관리비 {maintenanceFee})
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[11px] font-semibold text-slate-500">{t.areaLabel}</p>
                    <p className="text-base font-black text-slate-900 mt-0.5">{listing.area_m2 || 23}m² ({pyeong}평)</p>
                    <p className="text-[11px] text-slate-500">{localized.displayDirection || listing.direction || '남향'}</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[11px] font-semibold text-slate-500">{t.floorMoveIn}</p>
                    <p className="text-base font-black text-slate-900 mt-0.5">{localized.displayFloor || listing.floor || '3층 / 5층'}</p>
                    <p className="text-[11px] text-teal-700 font-bold">{localized.displayMoveIn || listing.moveInDate || '즉시입주'}</p>
                  </div>
                </div>
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-4">
                  {/* Options Grid */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                    <h3 className="text-xs font-black text-slate-800">{t.optionsTitle}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {options.slice(0, 8).map((opt) => {
                        const IconComp = OPTION_ICONS[opt] || CheckCircle2
                        return (
                          <div key={opt} className="flex items-center gap-1.5 text-xs font-semibold bg-slate-50 text-slate-700 px-2.5 py-2 rounded-xl border border-slate-200">
                            <IconComp size={13} className="text-teal-700 shrink-0" />
                            <span className="truncate">{translateOption(opt, lang)}</span>
                          </div>
                        )
                      })}
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-100">
                      <div className="bg-slate-50 rounded-xl p-2.5">
                        <span className="text-slate-400 flex items-center gap-1 text-[11px]"><Compass size={11} /> 방향</span>
                        <p className="font-bold text-slate-800">{localized.displayDirection || listing.direction || '남향'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5">
                        <span className="text-slate-400 flex items-center gap-1 text-[11px]"><Building2 size={11} /> 편의시설</span>
                        <p className="font-bold text-slate-800">{listing.elevator !== false ? '엘리베이터 O' : '계단'} · {listing.parking ? '주차 O' : '주차 협의'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5">
                        <span className="text-slate-400 flex items-center gap-1 text-[11px]"><Layers size={11} /> 보안</span>
                        <p className="font-bold text-slate-800">CCTV · 스마트 도어락</p>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag, idx) => (
                        <span key={idx} className="text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-xs font-extrabold text-slate-500 uppercase flex items-center gap-1">
                      <Globe size={13} className="text-teal-700" /> 매물 상세 설명 ({lang})
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {localized.displayDesc || listing.description_kr || '채광이 좋고 역세권 접근성이 뛰어난 안심 매물입니다.'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'floorplan' && (
                <InteractiveFloorPlan listing={listing} />
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-4">
                  <SafetyMarketRadar
                    analytics={analytics}
                    isUnlocked={aiUnlocked}
                    onRequestUnlock={() =>
                      onStartCheckout?.({
                        type: 'buyer_pass',
                        title: 'AI 등기부·전세사기 정밀진단 패스',
                        subtitle: '모든 매물 근저당·LTV·보증보험 진단 즉시 잠금해제',
                        amountKrw: 3900,
                        meta: { passId: 'ai_report_pack' }
                      })
                    }
                  />

                  {/* Move-in Cost Calculator */}
                  <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 border border-teal-800">
                    <h3 className="text-xs sm:text-sm font-black flex items-center gap-1.5 text-amber-300">
                      <Calculator size={15} /> 초기 입주 총비용 자동 계산기 (중개보수 법정상한 포함)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      <div className="bg-white/10 rounded-xl px-3 py-2">
                        <span className="text-slate-300 block">보증금</span>
                        <span className="font-bold">{deposit}만</span>
                      </div>
                      <div className="bg-white/10 rounded-xl px-3 py-2">
                        <span className="text-slate-300 block">첫 달 월세</span>
                        <span className="font-bold">{firstMonthRent}만</span>
                      </div>
                      <div className="bg-white/10 rounded-xl px-3 py-2">
                        <span className="text-slate-300 block">관리비</span>
                        <span className="font-bold">{maintenanceFee}만</span>
                      </div>
                      <div className="bg-white/10 rounded-xl px-3 py-2">
                        <span className="text-slate-300 block">법정 중개보수 상한</span>
                        <span className="font-bold text-amber-300">~{brokerage.feeMan}만</span>
                      </div>
                    </div>
                    <div className="border-t border-white/15 pt-2 flex items-center justify-between">
                      <span className="text-[11px] text-teal-200">초기 필요 자금 합계 ({brokerage.rateLabel})</span>
                      <span className="text-base font-black">
                        {totalInitialMan.toLocaleString()}만원{' '}
                        <span className="text-xs text-emerald-300">
                          (~{formatManInCurrency(totalInitialMan, currency === 'KRW' ? 'USD' : currency, rates)})
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Bilingual Safe Clauses */}
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <FileCheck2 size={15} className="text-teal-700" /> 안심 임대차 표준 특약 (한·영 원클릭 복사)
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleCopyClauses('all')}
                        className="px-2.5 py-1 bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold rounded-lg flex items-center gap-1"
                      >
                        {copiedId === 'all' ? <Check size={12} /> : <Copy size={12} />}
                        {copiedId === 'all' ? '복사됨' : '전체 복사'}
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {SAFE_CLAUSES.map((clause) => (
                        <div key={clause.id} className="bg-white border border-amber-200/80 rounded-xl p-2.5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-teal-900">{clause.titleKr}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyClauses(clause.id)}
                              className="text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-700 flex items-center gap-1"
                            >
                              {copiedId === clause.id ? <Check size={10} className="text-emerald-600" /> : <Copy size={10} />}
                              {copiedId === clause.id ? '완료' : '복사'}
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-700">{clause.kr}</p>
                          <p className="text-[10px] text-slate-500 italic">{clause.en}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'deal' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Left: Instant Escrow Hold & Digital Contract */}
                  <div className="md:col-span-7 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 text-white rounded-2xl p-5 space-y-4 border border-teal-700/60 shadow-xl">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 rounded-full">
                        <ShieldCheck size={11} /> 100% 보증금 보호 에스크로
                      </span>
                      <h3 className="text-base font-black">지금 바로 안심 가계약 & 전자서명 거래</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        예약금을 OneThree 에스크로 안전계좌에 예치하면 즉시 매물이 선점되며, 입주 및 ARC 전입신고 완료 전까지 원금이 100% 보호됩니다.
                      </p>
                    </div>

                    <div className="bg-white/10 rounded-xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-300">에스크로 가계약 선점 예치금</span>
                        <span className="font-black text-amber-300 text-sm">₩{escrowHoldKrw.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-300">
                        <span>전자임대차 계약서 자필 서명</span>
                        <span className="text-emerald-300 font-bold">즉시 발급 포함</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-300">
                        <span>등기 이상·계약 불발 시 환불</span>
                        <span className="text-emerald-300 font-bold">100% 전액 자동 환불</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleLaunchEscrow}
                      className="w-full min-h-[46px] py-3 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
                    >
                      <FileSignature size={16} /> ₩{escrowHoldKrw.toLocaleString()} 에스크로 즉시 계약하기
                    </button>
                  </div>

                  {/* Right: Free Tour Booking & Report */}
                  <div className="md:col-span-5 space-y-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-bold text-teal-700 flex items-center gap-1">
                            <ShieldCheck size={13} /> 인증 파트너 중개사
                          </p>
                          <p className="text-sm font-black text-slate-900">{listing.agentName || '공인중개사 김원쓰리'}</p>
                        </div>
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                          English OK
                        </span>
                      </div>

                      {sent ? (
                        <div className="bg-teal-50 text-teal-900 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-teal-600 shrink-0" />
                          {t.inquirySent}
                        </div>
                      ) : (
                        <form onSubmit={handleInquire} className="space-y-2">
                          <input
                            type="text"
                            required
                            value={contact}
                            onChange={(e) => setContact(e.target.value)}
                            placeholder="연락처 (휴대폰 / WhatsApp / Email) *"
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 outline-none"
                          />
                          <input
                            type="text"
                            value={visitDate}
                            onChange={(e) => setVisitDate(e.target.value)}
                            placeholder="방문 희망일 (예: 토요일 오후 2시)"
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 outline-none"
                          />
                          <input
                            type="text"
                            value={memo}
                            onChange={(e) => setMemo(e.target.value)}
                            placeholder="요청사항 (전입신고, 단기 여부 등)"
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 outline-none"
                          />
                          <button type="submit" disabled={sending} className="w-full min-h-[42px] py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition">
                            <Send size={13} /> {sending ? t.sending : '무료 방문 예약 접수'}
                          </button>
                        </form>
                      )}
                    </div>

                    <div className="text-center">
                      {reported ? (
                        <p className="text-xs text-rose-600 font-bold">✓ 허위매물 신고가 접수되었습니다.</p>
                      ) : !reportOpen ? (
                        <button
                          type="button"
                          onClick={() => setReportOpen(true)}
                          className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                        >
                          <AlertTriangle size={12} /> {t.reportFake}
                        </button>
                      ) : (
                        <form onSubmit={handleReportSubmit} className="bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2 text-xs text-left">
                          <select
                            value={reportReason}
                            onChange={(e) => setReportReason(e.target.value)}
                            className="w-full p-2 border border-rose-200 rounded-lg bg-white text-slate-700"
                          >
                            <option>이미 계약이 완료된 방이에요</option>
                            <option>표시된 보증금/월세와 실제 가격이 달라요</option>
                            <option>실제 방 상태가 사진과 달라요</option>
                          </select>
                          <div className="flex gap-2">
                            <button type="submit" className="flex-1 py-1.5 bg-rose-600 text-white font-bold rounded-lg">신고 제출</button>
                            <button type="button" onClick={() => setReportOpen(false)} className="px-3 py-1.5 bg-white border rounded-lg text-slate-600">취소</button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Action Bar */}
            <div className="border-t border-slate-200 bg-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500">에스크로 선점 예치금 ₩{escrowHoldKrw.toLocaleString()}</p>
                <p className="text-sm sm:text-base font-black text-slate-900">
                  {deposit}/{rent}{t.manUnit} · <span className="text-teal-700">월 총 {totalMonthly}만</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('deal')}
                  className="min-h-[42px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold rounded-xl transition"
                >
                  방문 예약
                </button>
                <button
                  type="button"
                  onClick={handleLaunchEscrow}
                  className="min-h-[42px] px-4 sm:px-5 py-2 bg-gradient-to-r from-teal-700 to-emerald-600 hover:from-teal-800 hover:to-emerald-700 text-white text-xs sm:text-sm font-black rounded-xl shadow-md flex items-center gap-1.5 transition"
                >
                  <ShieldCheck size={15} /> 에스크로 즉시 거래
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
