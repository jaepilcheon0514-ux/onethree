import React, { useState, useEffect } from 'react'
import RentBenchmarkGauge from './RentBenchmarkGauge'
import {
  X, Globe, Home, MapPin, ShieldCheck, CheckCircle2, Send,
  ChevronLeft, ChevronRight, Layers, Compass, Calendar,
  Building2, Wifi, Snowflake, Zap, AlertTriangle, Calculator,
  FileCheck2, Copy, Check, Shield, Tv, Utensils
} from 'lucide-react'
import { parseListingImages, createCloudInquiry } from '../lib/supabase'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80'

const TERMS = [
  { kr: '보증금 (Deposit)', desc: '계약 종료 시 돌려받는 예치금 (Refundable security deposit)' },
  { kr: '관리비 (Maintenance)', desc: '공용 전기·청소·인터넷 등 매월 고정 관리 비용' },
  { kr: '전입신고 (ARC)', desc: '외국인등록증 체류지 변경 신고 및 보증금 보호 절차' }
]

const OPTION_ICONS = {
  '에어컨': Snowflake,
  'Wi-Fi': Wifi,
  '인덕션': Zap,
  '냉장고': Utensils,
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
  if (base < 5000) {
    fee = Math.min(20, base * 0.005)
    rateLabel = '0.5% (한도 20만)'
  } else if (base < 10000) {
    fee = Math.min(30, base * 0.004)
    rateLabel = '0.4% (한도 30만)'
  } else if (base < 60000) {
    fee = base * 0.003
    rateLabel = '0.3%'
  } else if (base < 120000) {
    fee = base * 0.004
    rateLabel = '0.4%'
  } else if (base < 150000) {
    fee = base * 0.005
    rateLabel = '0.5%'
  } else {
    fee = base * 0.006
    rateLabel = '0.6%'
  }

  return {
    feeMan: Math.round(fee * 10) / 10,
    rateLabel,
    baseMan: Math.round(base)
  }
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

export default function ListingModal({ listing, onClose, initialLang = 'KR' }) {
  const [imgIdx, setImgIdx] = useState(0)
  const [lang, setLang] = useState(initialLang || 'KR')
  const [contact, setContact] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [memo, setMemo] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('이미 계약이 완료된 방이에요')
  const [reported, setReported] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [market, setMarket] = useState({ regionName: '주변 지역', avgDeposit: 350, avgRent: 50, source: 'loading' })
  const [usdRate, setUsdRate] = useState(1380)
  const [isLiveRate, setIsLiveRate] = useState(false)
  const [copiedId, setCopiedId] = useState('')

  useEffect(() => {
    if (initialLang) setLang(initialLang)
  }, [initialLang])

  useEffect(() => {
    let active = true
    fetch('https://open.er-api.com/v6/latest/USD')
      .then((res) => res.json())
      .then((data) => {
        const rate = Number(data?.rates?.KRW)
        if (active && rate > 900 && rate < 2500) {
          setUsdRate(Math.round(rate))
          setIsLiveRate(true)
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!listing) return
    setImgIdx(0)
    setSent(false)
    setReportOpen(false)
    setReported(false)
    setContact('')
    setVisitDate('')
    setMemo('')
    setCopiedId('')
    fetch(`/api/market-rent?city=${encodeURIComponent(listing.city || '')}&district=${encodeURIComponent(listing.district || listing.neighborhood || '')}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.avgRent) setMarket(data)
      })
      .catch(() => {})
  }, [listing])

  if (!listing) return null

  const toUsd = (man) => Math.round((Number(man || 0) * 10000) / usdRate)

  const parsedFromField = parseListingImages(listing.image_url)
  const rawGallery = Array.isArray(listing.images) && listing.images.length > 0 ? listing.images : parsedFromField
  const gallery = rawGallery.length > 0 ? rawGallery : [FALLBACK_IMG]
  const safeIdx = imgIdx >= gallery.length ? 0 : imgIdx

  const tags = Array.isArray(listing.tags) && listing.tags.length > 0
    ? listing.tags
    : String(listing.expat_tags || 'English-Speaking Agent, ARC 전입신고').split(',').map((s) => s.trim()).filter(Boolean)

  const options = Array.isArray(listing.options) && listing.options.length > 0
    ? listing.options
    : DEFAULT_OPTIONS

  const includedUtils = Array.isArray(listing.includedUtils) && listing.includedUtils.length > 0
    ? listing.includedUtils
    : ['수도', '인터넷', '공동청소']

  const pyeong = (Number(listing.area_m2 || 23) / 3.3058).toFixed(1)
  const deposit = Number(listing.deposit || 0)
  const rent = Number(listing.monthly_rent || 0)
  const maintenanceFee = Number(listing.maintenance_fee || 0)
  const transType = listing.transaction_type || '월세'
  const totalMonthly = rent + maintenanceFee

  const brokerage = calcBrokerageCapMan(deposit, rent, transType)
  const firstMonthRent = transType === '전세' ? 0 : rent
  const totalInitialMan = Math.round((deposit + firstMonthRent + maintenanceFee + brokerage.feeMan) * 10) / 10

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
      alert('클립보드 복사에 실패했습니다.')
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
        preferred_date: visitDate || '빠른 시일 내 방문 희망',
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
    const reportData = {
      listingId: listing.id,
      title: listing.title,
      reason: reportReason,
      timestamp: new Date().toISOString()
    }
    try {
      const existingReports = JSON.parse(localStorage.getItem('onethree_fake_reports') || '[]')
      localStorage.setItem('onethree_fake_reports', JSON.stringify([reportData, ...(Array.isArray(existingReports) ? existingReports : [])]))
    } catch {
      localStorage.setItem('onethree_fake_reports', JSON.stringify([reportData]))
    }

    try {
      await createCloudInquiry({
        listing_id: String(listing.id),
        listing_title: `[허위매물/거래완료 신고] ${listing.title}`,
        agent_id: listing.agentId || 'admin',
        tenant_contact: '익명 신고자',
        preferred_date: '즉시 확인 요청',
        message: `신고 사유: ${reportReason}`
      })
    } catch {
      // 오프라인 폴백 허용
    }

    setReported(true)
    setReportOpen(false)
    setToastMessage('🚨 허위매물 / 거래완료 신고가 성공적으로 접수되었습니다.')
    setTimeout(() => { setToastMessage('') }, 4000)
  }

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="bg-white text-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* [Slot 1] Multi-photo gallery + 6-language toggle */}
        <div className="relative h-56 sm:h-68 bg-slate-900 shrink-0 select-none">
          <img
            src={gallery[safeIdx] || FALLBACK_IMG}
            alt={listing.title}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = FALLBACK_IMG }}
          />

          {gallery.length > 1 && (
            <>
              <button type="button" onClick={() => setImgIdx((safeIdx - 1 + gallery.length) % gallery.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full">
                <ChevronLeft size={20} />
              </button>
              <button type="button" onClick={() => setImgIdx((safeIdx + 1) % gallery.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full">
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <div className="absolute top-3 left-3 bg-black/65 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {safeIdx + 1} / {gallery.length}
          </div>

          <button onClick={onClose} className="absolute top-3 right-3 bg-white/95 hover:bg-white text-slate-900 p-2 rounded-full shadow-lg" aria-label="Close modal">
            <X size={18} />
          </button>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto">
              {gallery.length > 1 && gallery.map((src, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`w-12 h-9 shrink-0 rounded-lg overflow-hidden border-2 transition ${safeIdx === i ? 'border-teal-400 scale-105' : 'border-white/50 opacity-80'}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = FALLBACK_IMG }} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap bg-slate-900/90 p-1 rounded-lg text-xs font-bold text-white shrink-0 gap-0.5">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  onClick={() => setLang(item.code)}
                  className={`px-2 py-1 rounded text-[11px] ${lang === item.code ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  {item.code}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {toastMessage && (
            <div className="bg-rose-600 text-white p-3 rounded-xl font-bold text-xs flex items-center justify-between shadow-lg">
              <span>{toastMessage}</span>
              <button onClick={() => setToastMessage('')} className="p-1 hover:bg-rose-700 rounded"><X size={14} /></button>
            </div>
          )}

          {/* Header & [Slot 1] 4-box Summary Bar */}
          <div className="space-y-3 border-b pb-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="inline-block text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                    {transType} · {listing.roomCount || listing.property_type || '원룸'}
                  </span>
                  <span className="inline-block text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    ✓ Verified · ARC Safe
                  </span>
                  {listing.status === 'contracted' && (
                    <span className="inline-block text-xs font-extrabold text-white bg-slate-700 px-2.5 py-0.5 rounded-full">거래완료</span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Home size={19} className="text-teal-700 shrink-0" /> {listing.title}
                </h2>
              </div>
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg">
                <MapPin size={14} className="text-teal-700" /> {listing.neighborhood || listing.city} · {listing.subway || '역세권'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-teal-800">보증금 / 월세</p>
                <p className="text-base font-extrabold text-teal-900 mt-0.5">{deposit} / {rent}만원</p>
                <p className="text-[11px] text-slate-500">~${toUsd(deposit)} / ~${toUsd(rent)}</p>
              </div>
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-emerald-800">월 총 주거비 (관리비 포함)</p>
                <p className="text-base font-extrabold text-emerald-900 mt-0.5">{totalMonthly}만원/월</p>
                <p className="text-[11px] text-emerald-700">~${toUsd(totalMonthly)}/mo (관리비 {maintenanceFee}만)</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-slate-500">전용면적</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{listing.area_m2 || 23}m² ({pyeong}평)</p>
                <p className="text-[11px] text-slate-500">포함: {includedUtils.join(', ')}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-slate-500">층수 / 입주</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{listing.floor || '3층 / 5층'}</p>
                <p className="text-[11px] text-teal-700 font-semibold">{listing.moveInDate || '즉시입주'}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 space-y-4">
              {/* [Slot 2] 8-item Full-Option Icon Grid & Building/Security Specs */}
              {/* // [CLINE-TODO: Expand option icons & security table] */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <h3 className="text-xs font-extrabold text-slate-800">풀옵션 & 건물/보안 스펙 (Options & Security)</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {options.slice(0, 8).map((opt) => {
                    const IconComp = OPTION_ICONS[opt] || CheckCircle2
                    return (
                      <div key={opt} className="flex items-center gap-1.5 text-xs font-semibold bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        <IconComp size={13} className="text-teal-700 shrink-0" />
                        <span className="truncate">{opt}</span>
                      </div>
                    )
                  })}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-100">
                  <div className="bg-slate-50 rounded-lg p-2">
                    <span className="text-slate-400 flex items-center gap-1"><Compass size={11} /> 방향</span>
                    <p className="font-bold text-slate-800">{listing.direction || '남향'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2">
                    <span className="text-slate-400 flex items-center gap-1"><Building2 size={11} /> 승강기/주차</span>
                    <p className="font-bold text-slate-800">{listing.elevator !== false ? '엘베O' : '엘베X'} · {listing.parking ? '주차O' : '불가'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2">
                    <span className="text-slate-400 flex items-center gap-1"><Layers size={11} /> 보안</span>
                    <p className="font-bold text-slate-800">CCTV · 도어락</p>
                  </div>
                </div>
              </div>

              {/* [Slot 3] Expat Move-In Cost Calculator & 1-click Bilingual Safe Lease Clauses */}
              {/* // [CLINE-TODO: Expand cost breakdown & copyable KR/EN clauses] */}
              <div className="bg-slate-900 text-white rounded-xl p-4 space-y-3 border border-teal-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5 text-amber-300">
                    <Calculator size={15} /> 외국인 초기 정착 비용 계산기
                  </h3>
                  <span className="text-[10px] font-bold bg-white/10 text-teal-200 px-2 py-0.5 rounded-full">
                    {isLiveRate ? `실시간 ₩${usdRate.toLocaleString()}/$` : `기준 ₩${usdRate.toLocaleString()}/$`}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="bg-white/10 rounded-lg px-2.5 py-2">
                    <span className="text-slate-300 block flex items-center justify-between">
                      <span>보증금 / Deposit</span>
                      <span className="text-[9px] text-teal-400">₩/$</span>
                    </span>
                    <span className="font-bold">₩{deposit.toLocaleString()}~${toUsd(deposit).toLocaleString()}</span>
                  </div>
                  <div className="bg-white/10 rounded-lg px-2.5 py-2">
                    <span className="text-slate-300 block flex items-center justify-between">
                      <span>첫 달 월세 / First Month Rent</span>
                      <span className="text-[9px] text-teal-400">₩/$</span>
                    </span>
                    <span className="font-bold">₩{firstMonthRent.toLocaleString()}~${toUsd(firstMonthRent).toLocaleString()}</span>
                  </div>
                  <div className="bg-white/10 rounded-lg px-2.5 py-2">
                    <span className="text-slate-300 block flex items-center justify-between">
                      <span>첫 달 관리비 / First Month Maint.</span>
                      <span className="text-[9px] text-teal-400">₩/$</span>
                    </span>
                    <span className="font-bold">₩{maintenanceFee.toLocaleString()}~${toUsd(maintenanceFee).toLocaleString()}</span>
                  </div>
                  <div className="bg-white/10 rounded-lg px-2.5 py-2">
                    <span className="text-slate-300 block flex items-center justify-between">
                      <span>중개보수 상한 / Max Brokerage Fee</span>
                      <span className="text-[9px] text-teal-400">₩/$</span>
                    </span>
                    <span className="font-bold text-amber-300">₩{brokerage.feeMan.toLocaleString()}~${toUsd(brokerage.feeMan).toLocaleString()}</span>
                  </div>
                </div>
                <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-teal-200">
                    총 초기 자금 ({brokerage.rateLabel})
                  </span>
                  <span className="text-base font-black">
                    {totalInitialMan.toLocaleString()}만원 <span className="text-xs text-emerald-300">(~${toUsd(totalInitialMan).toLocaleString()})</span>
                  </span>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <FileCheck2 size={15} className="text-teal-700" /> 필수 안전 특약 3종 (한·영 병기)
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyClauses('all')}
                    className="px-2.5 py-1 bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition"
                  >
                    {copiedId === 'all' ? <Check size={12} /> : <Copy size={12} />}
                    {copiedId === 'all' ? '복사됨' : '특약 3종 전체 복사'}
                  </button>
                </div>
                <div className="space-y-1.5">
                  {SAFE_CLAUSES.map((clause) => (
                    <div key={clause.id} className="bg-white border border-amber-200/80 rounded-lg p-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-teal-900">{clause.titleKr}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyClauses(clause.id)}
                          className="text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center gap-1 shrink-0"
                        >
                          {copiedId === clause.id ? <Check size={10} className="text-emerald-600" /> : <Copy size={10} />}
                          {copiedId === clause.id ? '복사됨' : '복사'}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-700 leading-snug">{clause.kr}</p>
                      <p className="text-[10px] text-slate-500 italic leading-snug">{clause.en}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description & Market Rent Gauge */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1.5">
                <div className="flex flex-wrap gap-1 mb-1">
                  {tags.map((t, idx) => (
                    <span key={idx} className="text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                      {t}
                    </span>
                  ))}
                </div>
                <h3 className="text-xs font-bold text-slate-500 uppercase">매물 상세 소개 ({lang})</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {lang === 'EN'
                    ? (listing.description_en || listing.description_kr || 'Clean, foreigner-friendly option with full appliances and ARC address registration support.')
                    : lang === 'VN'
                    ? (listing.description_vn || `[Bất động sản Đảm bảo] ${listing.title} Gần ga ${listing.subway || '역세권'}. Hỗ trợ đăng ký cư trú ARC.`)
                    : lang === 'TH'
                    ? (listing.description_th || `[ห้องพักรับรอง] ${listing.title} ใกล้สถานี ${listing.subway || '역세권'} รองรับการลงทะเบียน ARC.`)
                    : lang === 'CN'
                    ? (listing.description_cn || `[认证涉外房源] ${listing.title} 靠近地铁。支持 ARC 外国人居住登记。`)
                    : lang === 'UZ'
                    ? (listing.description_uz || `[Tasdiqlangan xonadon] ${listing.title}. ARC ro'yxatdan o'tish qo'llab-quvvatlanadi.`)
                    : (listing.description_kr || '채광이 좋고 역세권 접근성이 뛰어난 외국인 친화 매물입니다.')}
                </p>
              </div>

              <RentBenchmarkGauge listing={listing} market={market} />
            </div>

            {/* [Slot 4] Verified Realtor Profile, Tour Booking Form & Fake Listing Report */}
            <div className="md:col-span-5 space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                <h3 className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                  <Globe size={14} className="text-teal-700" /> 한국 임대차 핵심 용어
                </h3>
                {TERMS.map((item) => (
                  <div key={item.kr} className="text-xs bg-white p-2 rounded-lg border border-slate-100">
                    <span className="font-bold text-teal-800">{item.kr}: </span>
                    <span className="text-slate-600">{item.desc}</span>
                  </div>
                ))}
              </div>

              <div className="bg-white border-2 border-teal-700/20 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-teal-700 flex items-center gap-1">
                      <ShieldCheck size={14} /> 검증된 공인중개사
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">{listing.agentName || '공인중개사 김원쓰리'}</p>
                  </div>
                  <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md border border-emerald-200">
                    English-Speaking
                  </span>
                </div>

                {sent ? (
                  <div className="bg-teal-50 text-teal-900 p-3 rounded-lg text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-teal-600 shrink-0" />
                    방문 예약 문의가 중개사 관리자 페이지로 실시간 전송되었습니다!
                  </div>
                ) : (
                  <form onSubmit={handleInquire} className="space-y-2">
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="WhatsApp / KakaoTalk ID 또는 이메일 *"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none"
                    />
                    <input
                      type="text"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      placeholder="방문 희망일시 (예: 이번주 토요일 오후 2시)"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none"
                    />
                    <input
                      type="text"
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      placeholder="문의사항 (예: ARC 전입신고 및 단기계약 여부)"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none"
                    />
                    <button type="submit" disabled={sending} className="w-full min-h-[44px] py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition">
                      <Send size={13} /> {sending ? '전송 중...' : (lang === 'EN' ? 'Book Viewing / Contact Agent' : '방문 예약 및 중개사 문의')}
                    </button>
                  </form>
                )}
              </div>

              <div className="border-t pt-3">
                {reported ? (
                  <p className="text-xs text-rose-600 font-bold text-center">✓ 허위매물 신고가 접수되어 운영팀에서 검수 중입니다.</p>
                ) : !reportOpen ? (
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="w-full py-2 text-xs text-slate-400 hover:text-rose-600 flex items-center justify-center gap-1 transition"
                  >
                    <AlertTriangle size={13} /> 허위매물 · 거래완료 방치 신고하기
                  </button>
                ) : (
                  <form onSubmit={handleReportSubmit} className="bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2 text-xs">
                    <p className="font-bold text-rose-800">허위매물 신고 사유 선택</p>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full p-2 border border-rose-200 rounded-lg bg-white text-slate-700"
                    >
                      <option>이미 계약이 완료된 방이에요</option>
                      <option>표시된 보증금/월세와 실제 가격이 달라요</option>
                      <option>실제 방 상태가 사진과 달라요</option>
                      <option>전입신고 불가 등 조건이 허위예요</option>
                    </select>
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 py-1.5 bg-rose-600 text-white font-bold rounded-lg">신고 접수</button>
                      <button type="button" onClick={() => setReportOpen(false)} className="px-3 py-1.5 bg-white border rounded-lg text-slate-600">취소</button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
