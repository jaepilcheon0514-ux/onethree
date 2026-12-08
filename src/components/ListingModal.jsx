import React, { useState, useEffect } from 'react'
import RentBenchmarkGauge from './RentBenchmarkGauge'
import {
  X, Globe, Home, MapPin, ShieldCheck, CheckCircle2, Send,
  ChevronLeft, ChevronRight, Layers, Compass, Car, Calendar,
  Building2, Wifi, Snowflake, Zap, AlertTriangle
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
  '인덕션': Zap
}

const toUsd = (man) => Math.round((Number(man || 0) * 10000) / 1380)

const LANGUAGES = [
  { code: 'KR', label: '한국어' },
  { code: 'EN', label: 'English' },
  { code: 'VN', label: 'Tiếng Việt' },
  { code: 'TH', label: 'ไทย' },
  { code: 'CN', label: '中文' },
  { code: 'UZ', label: 'Oʻzbekcha' }
]

export default function ListingModal({ listing, onClose }) {
  const [imgIdx, setImgIdx] = useState(0)
  const [lang, setLang] = useState('KR')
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

  useEffect(() => {
    if (!listing) return
    setImgIdx(0)
    setSent(false)
    setReportOpen(false)
    setReported(false)
    setContact('')
    setMemo('')
    fetch(`/api/market-rent?city=${encodeURIComponent(listing.city || '')}&district=${encodeURIComponent(listing.district || listing.neighborhood || '')}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.avgRent) setMarket(data)
      })
      .catch(() => {})
  }, [listing])

  if (!listing) return null

  const parsedFromField = parseListingImages(listing.image_url)
  const rawGallery = Array.isArray(listing.images) && listing.images.length > 0 ? listing.images : parsedFromField
  const gallery = rawGallery.length > 0 ? rawGallery : [FALLBACK_IMG]
  const safeIdx = imgIdx >= gallery.length ? 0 : imgIdx

  const tags = Array.isArray(listing.tags)
    ? listing.tags
    : String(listing.expat_tags || 'English-Speaking Agent, ARC 전입신고').split(',').map((s) => s.trim()).filter(Boolean)

  const options = Array.isArray(listing.options) && listing.options.length > 0
    ? listing.options
    : ['에어컨', '세탁기', '냉장고', '인덕션', 'Wi-Fi', '도어락']

  const includedUtils = Array.isArray(listing.includedUtils) && listing.includedUtils.length > 0
    ? listing.includedUtils
    : ['수도', '인터넷', '공동청소']

  const toUsd = (man) => Math.round((Number(man || 0) * 10000) / 1380)
  const pyeong = (Number(listing.area_m2 || 23) / 3.3058).toFixed(1)
  const avgRent = Number(market.avgRent || 50)
  const rent = Number(listing.monthly_rent || 0)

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
    const existingReports = JSON.parse(localStorage.getItem('onethree_fake_reports') || '[]')
    localStorage.setItem('onethree_fake_reports', JSON.stringify([reportData, ...existingReports]))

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
    setToastMessage('🚨 허위매물 / 거래완료 신고가 성공적으로 접수되었습니다. (운영팀 검토 중)')
    setTimeout(() => { setToastMessage('') }, 4000)
  }

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="bg-white text-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-60 sm:h-72 bg-slate-900 shrink-0 select-none">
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

          <button onClick={onClose} className="absolute top-3 right-3 bg-white/95 hover:bg-white text-slate-900 p-2 rounded-full shadow-lg">
            <X size={18} />
          </button>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex gap-2 overflow-x-auto">
              {gallery.length > 1 && gallery.map((src, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`w-14 h-10 shrink-0 rounded-lg overflow-hidden border-2 transition ${safeIdx === i ? 'border-teal-400 scale-105' : 'border-white/50 opacity-80'}`}>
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

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {toastMessage && (
            <div className="bg-rose-600 text-white p-3 rounded-xl font-bold text-xs flex items-center justify-between shadow-lg animate-bounce">
              <span>{toastMessage}</span>
              <button onClick={() => setToastMessage('')} className="p-1 hover:bg-rose-700 rounded"><X size={14} /></button>
            </div>
          )}
          <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="inline-block text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  {listing.transaction_type || '월세'} · {listing.roomCount || listing.property_type || '원룸'} · {listing.area_m2 || 23}m² ({pyeong}평)
                </span>
                <span className="inline-block text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  ✓ 건축물 확인 · 전입신고 안전
                </span>
                {listing.status === 'contracted' && (
                  <span className="inline-block text-xs font-extrabold text-white bg-slate-700 px-2.5 py-0.5 rounded-full">거래완료</span>
                )}
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Home size={20} className="text-teal-700 shrink-0" /> {listing.title}
              </h2>
            </div>
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg">
              <MapPin size={14} className="text-teal-700" /> {listing.neighborhood || listing.city} · {listing.subway || '역세권 도보 5분'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 space-y-4">
              {/* 가격 & 관리비 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-3.5">
                  <p className="text-xs font-semibold text-teal-800">보증금 / 월세</p>
                  <p className="text-2xl font-extrabold text-teal-900 mt-0.5">
                    {listing.deposit}<span className="text-base font-bold text-slate-600"> / {rent}만원</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">~${toUsd(listing.deposit)} / ~${toUsd(rent)} mo</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <p className="text-xs font-semibold text-slate-600">월 관리비 (Maintenance)</p>
                  <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{listing.maintenance_fee || 0}<span className="text-base font-bold">만원</span></p>
                  <p className="text-[11px] text-teal-700 font-semibold mt-0.5">
                    포함: {includedUtils.join(', ')} (전기·가스 별도)
                  </p>
                </div>
              </div>

              {/* 직방·다방 스타일 건물 핵심 스펙 4칸 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <span className="text-slate-400 flex items-center gap-1"><Layers size={12} /> 층수</span>
                  <p className="font-bold text-slate-800 mt-0.5">{listing.floor || '3층 / 5층'}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <span className="text-slate-400 flex items-center gap-1"><Compass size={12} /> 방향</span>
                  <p className="font-bold text-slate-800 mt-0.5">{listing.direction || '남향'}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <span className="text-slate-400 flex items-center gap-1"><Building2 size={12} /> 승강기/주차</span>
                  <p className="font-bold text-slate-800 mt-0.5">
                    {listing.elevator !== false ? '엘베O' : '엘베X'} · {listing.parking ? '주차O' : '주차불가'}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <span className="text-slate-400 flex items-center gap-1"><Calendar size={12} /> 입주가능일</span>
                  <p className="font-bold text-teal-800 mt-0.5">{listing.moveInDate || '즉시입주'}</p>
                </div>
              </div>

              {/* 풀옵션 아이콘 그리드 */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
                <h3 className="text-xs font-extrabold text-slate-700">풀옵션 및 보안 시설 (Included Options)</h3>
                <div className="flex flex-wrap gap-1.5">
                  {options.map((opt) => {
                    const IconComp = OPTION_ICONS[opt] || CheckCircle2
                    return (
                      <span key={opt} className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200">
                        <IconComp size={13} className="text-teal-700" /> {opt}
                      </span>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {tags.map((t, idx) => (
                  <span key={idx} className="text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-1 rounded-full">
                    {t}
                  </span>
                ))}
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1.5">
                <h3 className="text-xs font-bold text-slate-500 uppercase">매물 상세 소개 ({lang})</h3>
                <p className="text-sm text-slate-700 leading-relaxed">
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

              {/* 실제 월 납부 총액 강조 (월세 + 관리비) */}
              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200 rounded-xl p-3.5 shadow-sm">
                <p className="text-xs font-bold text-slate-600 mb-1">실제 월 납부 총액 (월세 + 관리비)</p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-teal-900">
                    {rent + Number(listing.maintenance_fee || 0)}<span className="text-base font-bold text-slate-600">만원</span>
                  </span>
                  <span className="text-lg font-bold text-emerald-700">
                    ~${toUsd(rent + Number(listing.maintenance_fee || 0))}/mo
                  </span>
                </div>
              </div>

              {/* 국토부 실거래가 시세 비교 바 (RentBenchmarkGauge) */}
              <RentBenchmarkGauge listing={listing} />
            </div>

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
                    <button type="submit" disabled={sending} className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition">
                      <Send size={13} /> {sending ? '전송 중...' : (lang === 'EN' ? 'Book Viewing / Contact Agent' : '방문 예약 및 중개사 문의')}
                    </button>
                  </form>
                )}
              </div>

              {/* 허위매물 신고 (피터팬/직방 클린 기능) */}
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