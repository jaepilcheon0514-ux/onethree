import React, { useState, useEffect } from 'react'
import {
  Building2, PlusCircle, ClipboardList, MessageSquare, CheckCircle2,
  Trash2, RefreshCw, ShieldCheck, Lock, User, KeyRound, Sparkles,
  AlertCircle, Search, Loader2, ImagePlus, Check, ArrowLeft, LogOut, Calendar, Phone, Pencil,
  Rocket, Crown, Wallet, FileText
} from 'lucide-react'
import {
  uploadListingImage,
  createCloudListing,
  updateCloudListing,
  updateCloudListingStatus,
  deleteCloudListing,
  fetchCloudInquiries,
  updateCloudInquiryStatus,
  parseListingImages
} from '../lib/supabase'
import { translatePhrase } from '../lib/i18n'
import { geocodeKoreanAddressFree } from '../lib/freeApis'
import { getListingBoostTier } from '../lib/commerceStore'
import { SellerAnalyticsChart } from './DrawnVisuals'

const PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop'
]

const CITY_COORDS = {
  '서울': { lat: 37.5665, lng: 126.9780 }, '인천': { lat: 37.4563, lng: 126.7052 },
  '경기': { lat: 37.2636, lng: 127.0286 }, '부산': { lat: 35.1796, lng: 129.0756 },
  '대구': { lat: 35.8714, lng: 128.6014 }, '대전': { lat: 36.3504, lng: 127.3845 },
  '광주': { lat: 35.1595, lng: 126.8526 }, '제주': { lat: 33.4996, lng: 126.5312 }
}

const TAG_OPTIONS = ['English-Speaking Agent', 'ARC 전입신고', 'Full Option', 'Short-Term', '무보증/단기', 'Escrow Ready']
const ROOM_OPTIONS = ['에어컨', '세탁기', '냉장고', '인덕션', '전자레인지', '침대', 'Wi-Fi', '도어락']

function compressImageFallback(file, maxWidth = 1000) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => resolve(ev.target.result)
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  })
}

export default function RealtorPortal({
  agent,
  onLoginSuccess,
  onLogout,
  onBackToTenant,
  cloudListings = [],
  allListings = [],
  onListingsChanged,
  commerceState,
  onStartCheckout,
  onUpdateDealStatus,
  onOpenSellerMembership
}) {
  const [loginForm, setLoginForm] = useState({ id: '', password: '', code: '' })
  const [loginError, setLoginError] = useState('')
  const [activeTab, setActiveTab] = useState('deals')
  const [inquiries, setInquiries] = useState([])
  const [loadingInquiries, setLoadingInquiries] = useState(false)

  const INITIAL_FORM = {
    title: '', city: '서울', neighborhood: '마포구 연남동', subway: '홍대입구역 도보 4분',
    transType: '월세', roomType: '원룸', deposit: '1000', rent: '65', fee: '10',
    areaM2: '23.5', floor: '3층 / 5층', direction: '남향', moveInDate: '즉시입주 가능',
    elevator: true, parking: false,
    options: ['에어컨', '세탁기', '냉장고', '인덕션', 'Wi-Fi', '도어락'],
    tags: ['English-Speaking Agent', 'ARC 전입신고', 'Escrow Ready'],
    descKr: '채광이 매우 좋고 보안이 철저한 풀옵션 매물입니다.',
    descEn: '', descVn: '', descTh: '', descCn: '', descUz: '',
    boostOption: 'none'
  }

  const [f, setF] = useState(INITIAL_FORM)
  const [photos, setPhotos] = useState([])
  const [engAddr, setEngAddr] = useState('')
  const [resolvedGeo, setResolvedGeo] = useState(null)
  const [addrLoading, setAddrLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const loadInquiries = async () => {
    setLoadingInquiries(true)
    try {
      const rows = await fetchCloudInquiries()
      setInquiries(rows)
    } catch {
      setInquiries([])
    } finally {
      setLoadingInquiries(false)
    }
  }

  useEffect(() => {
    if (agent) loadInquiries()
  }, [agent])

  if (!agent) {
    const handleQuickDemoEnter = () => {
      onLoginSuccess({
        id: 'realtor_one',
        name: '공인중개사 김원쓰리 (파트너)',
        agency: '원쓰리 글로벌 부동산 중개법인',
        regNo: '11440-2026-00313'
      })
    }

    const handleLoginSubmit = (e) => {
      e.preventDefault()
      if (!loginForm.id.trim() || !loginForm.password.trim() || !loginForm.code.trim()) {
        setLoginError('아이디, 비밀번호, 인증코드를 모두 입력해주세요.')
        return
      }
      const valid = ['ONETHREE2026', '1234'].includes(loginForm.code.trim().toUpperCase())
      if (!valid) {
        setLoginError('유효하지 않은 인증코드입니다. (테스트 코드: ONETHREE2026 또는 1234)')
        return
      }
      onLoginSuccess({
        id: loginForm.id.trim(),
        name: `파트너 (${loginForm.id.trim()})`,
        agency: '원쓰리 글로벌 부동산 중개법인',
        regNo: '11440-2026-00313'
      })
    }

    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 text-white p-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-full">
                <ShieldCheck size={13} /> OneThree Seller & Agent Studio
              </span>
              <button onClick={onBackToTenant} className="text-xs text-slate-300 hover:text-white flex items-center gap-1">
                <ArrowLeft size={14} /> 탐색 화면
              </button>
            </div>
            <h1 className="text-xl font-black pt-1">판매자 · 임대인 · 중개사 센터</h1>
            <p className="text-xs text-slate-300">매물 등록, 상위 1순위 부스트 결제, 에스크로 정산 및 방문 예약을 통합 관리합니다.</p>
          </div>

          <div className="p-6 space-y-4 text-sm">
            <button
              type="button"
              onClick={handleQuickDemoEnter}
              className="w-full py-3 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition"
            >
              <Sparkles size={15} /> 원클릭 판매자 · 중개사 스튜디오 바로 체험하기
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-3 text-[10px] font-bold text-slate-400">또는 파트너 계정 로그인</span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3">
              {loginError && (
                <div className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" /> {loginError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">아이디 (ID)</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={loginForm.id}
                    onChange={(e) => setLoginForm({ ...loginForm, id: e.target.value })}
                    placeholder="realtor_one"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">비밀번호</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-700">인증코드</label>
                  <span className="text-[10px] text-teal-700 font-bold">ONETHREE2026 / 1234</span>
                </div>
                <div className="relative">
                  <KeyRound size={15} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={loginForm.code}
                    onChange={(e) => setLoginForm({ ...loginForm, code: e.target.value })}
                    placeholder="ONETHREE2026"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-teal-600 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold shadow transition"
              >
                파트너 로그인
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  const deals = commerceState?.deals || []
  const boostedCount = Object.keys(commerceState?.boostedListings || {}).length
  const manageableListings = cloudListings.length > 0 ? [...cloudListings, ...allListings.slice(0, 6)] : allListings.slice(0, 8)
  const pendingInquiriesCount = inquiries.filter((i) => i.status === 'pending').length

  const handleToggleListingStatus = async (item) => {
    const nextStatus = item.status === 'contracted' ? 'active' : 'contracted'
    try {
      await updateCloudListingStatus(item.id, nextStatus)
      onListingsChanged()
    } catch (err) {
      alert(`상태 변경 안내: ${err.message}`)
    }
  }

  const handleDeleteListing = async (item) => {
    if (!window.confirm(`'${item.title}' 매물을 삭제할까요?`)) return
    try {
      await deleteCloudListing(item.id)
      onListingsChanged()
    } catch (err) {
      alert(`삭제 오류: ${err.message}`)
    }
  }

  const handleToggleInquiryStatus = async (inq) => {
    const next = inq.status === 'pending' ? 'confirmed' : 'pending'
    try {
      await updateCloudInquiryStatus(inq.id, next)
      loadInquiries()
    } catch (err) {
      alert(`상태 변경 오류: ${err.message}`)
    }
  }

  // Zero-Key OpenStreetMap Nominatim Geocoding!
  const handleAddressLookup = async () => {
    if (!f.neighborhood.trim()) return
    setAddrLoading(true)
    try {
      const geo = await geocodeKoreanAddressFree(`${f.city} ${f.neighborhood}`)
      if (geo) {
        setEngAddr(geo.roadAddr)
        if (geo.lat && geo.lng) setResolvedGeo({ lat: geo.lat, lng: geo.lng })
      }
    } finally {
      setAddrLoading(false)
    }
  }

  const buildMultiLangDescriptions = (formVal, addrStr) => {
    const base = formVal.descKr.trim() || '채광이 좋고 역세권 접근성이 뛰어난 풀옵션 매물입니다.'
    const subEn = translatePhrase(formVal.subway, 'EN')
    const subVn = translatePhrase(formVal.subway, 'VN')
    const subTh = translatePhrase(formVal.subway, 'TH')
    const subCn = translatePhrase(formVal.subway, 'CN')
    const subUz = translatePhrase(formVal.subway, 'UZ')
    const addrEn = addrStr ? ` (${addrStr})` : ''

    return {
      descEn: formVal.descEn.trim() || `[Verified Listing] Near ${subEn}${addrEn}. Floor: ${translatePhrase(formVal.floor, 'EN')}. Escrow & ARC supported. (${base})`,
      descVn: formVal.descVn.trim() || `[Phòng xác minh] Gần ${subVn}${addrEn}. Hỗ trợ ARC & Escrow. (${base})`,
      descTh: formVal.descTh.trim() || `[ห้องพักรับรอง] ใกล้ ${subTh}${addrEn}. รองรับ ARC. (${base})`,
      descCn: formVal.descCn.trim() || `[认证房源] 靠近 ${subCn}${addrEn}。支持安全托管交易。（${base}）`,
      descUz: formVal.descUz.trim() || `[Tasdiqlangan uy] ${subUz}${addrEn} yaqinida. (${base})`
    }
  }

  const handleTranslate = () => {
    const translated = buildMultiLangDescriptions({ ...f, descEn: '', descVn: '', descTh: '', descCn: '', descUz: '' }, engAddr)
    setF({ ...f, ...translated })
  }

  const handleFiles = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return
    const added = selectedFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      file,
      isSample: false
    }))
    setPhotos((prev) => [...prev.filter((p) => !p.isSample), ...added].slice(0, 8))
    e.target.value = ''
  }

  const handleStartEdit = (item) => {
    setEditingId(item.id)
    setF({
      ...INITIAL_FORM,
      title: item.title || '',
      city: item.city || '서울',
      neighborhood: item.neighborhood || '',
      subway: item.subway || '',
      transType: item.transaction_type || '월세',
      roomType: item.roomCount || '원룸',
      deposit: String(item.deposit ?? 0),
      rent: String(item.monthly_rent ?? 0),
      fee: String(item.maintenance_fee ?? 0),
      areaM2: String(item.area_m2 ?? 23),
      floor: item.floor || '3층 / 5층',
      direction: item.direction || '남향',
      moveInDate: item.moveInDate || '즉시입주 가능',
      elevator: item.elevator !== false,
      parking: Boolean(item.parking),
      options: Array.isArray(item.options) ? item.options : INITIAL_FORM.options,
      tags: Array.isArray(item.tags) ? item.tags : INITIAL_FORM.tags,
      descKr: item.description_kr || ''
    })
    const existingImgs = Array.isArray(item.images) && item.images.length > 0 ? item.images : parseListingImages(item.image_url)
    setPhotos(existingImgs.map((url, idx) => ({ id: `existing-${idx}-${Date.now()}`, url, file: null, isSample: false })))
    setActiveTab('post')
  }

  const handlePostSubmit = async (e) => {
    e.preventDefault()
    if (photos.length === 0) {
      alert('최소 1장 이상의 방 사진을 추가하거나 [샘플 사진 채우기]를 눌러주세요.')
      return
    }
    setSubmitting(true)
    try {
      const uploadedUrls = await Promise.all(
        photos.map(async (item) => {
          if (!item.file) return item.url
          const url = await uploadListingImage(item.file)
          return url || (await compressImageFallback(item.file))
        })
      )
      const validUrls = uploadedUrls.filter(Boolean)
      const fallbackCoords = CITY_COORDS[f.city] || { lat: 37.5665, lng: 126.9780 }
      const propMap = { '원룸': 'Studio', '투룸': 'Apartment', '오피스텔': 'Officetel', '아파트': 'Apartment' }
      const translatedDescs = buildMultiLangDescriptions(f, engAddr)

      const payload = {
        title: f.title.trim(),
        city: f.city,
        district: `${f.city} ${f.neighborhood}`,
        neighborhood: engAddr ? `${f.neighborhood} (${engAddr.split(',')[0]})` : f.neighborhood,
        subway: f.subway,
        property_type: propMap[f.roomType] || 'Studio',
        transaction_type: f.transType,
        room_count: f.roomType,
        deposit: Number(f.deposit) || 0,
        monthly_rent: Number(f.rent) || 0,
        maintenance_fee: Number(f.fee) || 0,
        area_m2: Number(f.areaM2) || 23.0,
        tags: f.tags,
        description_kr: f.descKr,
        description_en: translatedDescs.descEn,
        description_vn: translatedDescs.descVn,
        description_th: translatedDescs.descTh,
        description_cn: translatedDescs.descCn,
        description_uz: translatedDescs.descUz,
        image_url: validUrls.length === 1 ? validUrls[0] : JSON.stringify(validUrls),
        extra_info: {
          floor: f.floor,
          direction: f.direction,
          moveInDate: f.moveInDate,
          elevator: f.elevator,
          parking: f.parking,
          options: f.options
        },
        agent_id: agent.id,
        agent_name: agent.name
      }

      let savedListing = null
      if (editingId) {
        savedListing = await updateCloudListing(editingId, payload)
        setEditingId(null)
      } else {
        savedListing = await createCloudListing({
          ...payload,
          lat: resolvedGeo?.lat || (fallbackCoords.lat + (Math.random() - 0.5) * 0.025),
          lng: resolvedGeo?.lng || (fallbackCoords.lng + (Math.random() - 0.5) * 0.025)
        })
      }

      const chosenBoost = f.boostOption
      setPhotos([])
      setF(INITIAL_FORM)
      setResolvedGeo(null)
      onListingsChanged()
      setActiveTab('listings')

      // If seller opted for instant Paid Top Boost during registration, launch Checkout immediately!
      if (chosenBoost !== 'none' && savedListing?.id && onStartCheckout) {
        const isSuper = chosenBoost === 'super_top'
        onStartCheckout({
          type: 'listing_boost',
          title: isSuper ? '👑 SUPER TOP 최상단 1순위 고정 (14일)' : '⚡ 추천 상위노출 부스트 (7일)',
          subtitle: `신규 등록 매물: ${savedListing.title}`,
          amountKrw: isSuper ? 49000 : 19000,
          meta: { listingId: savedListing.id, tier: chosenBoost, days: isSuper ? 14 : 7 }
        })
      } else {
        alert('매물이 등록되어 지도 및 목록에 즉시 반영되었습니다!')
      }
    } catch (err) {
      alert(`매물 등록 오류: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-100 pb-12">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-950 text-amber-400 flex items-center justify-center shadow">
              <Building2 size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-slate-900">{agent.agency || '원쓰리 글로벌 부동산'}</h1>
                <span className="text-[11px] font-black bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 rounded-full">
                  플랜: {(commerceState?.sellerPlan || 'seller_free').replace('seller_', '').toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-500">등록번호: {agent.regNo || '11440-2026-00313'} · 에스크로 정산 & 상위노출 부스트 지원</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenSellerMembership}
              className="px-3 py-2 text-xs font-black bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 text-slate-950 rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Crown size={14} /> 파트너 프로 · 상위부스트
            </button>
            <button
              onClick={() => { onListingsChanged(); loadInquiries() }}
              className="px-3 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> 새로고침
            </button>
            <button
              onClick={onLogout}
              className="px-3 py-2 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl flex items-center gap-1.5"
            >
              <LogOut size={14} /> 로그아웃
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-5 space-y-5">
        {/* KPI Strip + Drawn Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div onClick={() => setActiveTab('deals')} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm cursor-pointer hover:border-teal-500 transition">
              <p className="text-xs font-bold text-slate-500">에스크로 거래 · 정산</p>
              <p className="text-2xl font-black text-indigo-700 mt-1">{deals.length}건</p>
              <p className="text-[11px] text-slate-400 mt-0.5">실시간 예치 & 서명 관리</p>
            </div>
            <div onClick={() => setActiveTab('listings')} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm cursor-pointer hover:border-amber-400 transition">
              <p className="text-xs font-bold text-slate-500">상위 노출 부스트</p>
              <p className="text-2xl font-black text-amber-600 mt-1">{boostedCount}건</p>
              <p className="text-[11px] text-slate-400 mt-0.5">검색 최상단 노출 중</p>
            </div>
            <div onClick={() => setActiveTab('inquiries')} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm cursor-pointer hover:border-teal-500 transition">
              <p className="text-xs font-bold text-slate-500">방문 예약 · 문의</p>
              <p className="text-2xl font-black text-teal-800 mt-1">{pendingInquiriesCount}건 <span className="text-xs font-normal text-slate-400">/ {inquiries.length}</span></p>
            </div>
            <div onClick={() => setActiveTab('post')} className="bg-gradient-to-br from-slate-950 to-teal-900 text-white p-4 rounded-2xl shadow-md cursor-pointer hover:opacity-95 transition flex flex-col justify-between">
              <p className="text-[11px] font-bold text-teal-300">즉시 등록 + 부스트</p>
              <p className="text-sm font-black flex items-center gap-1.5 mt-1"><PlusCircle size={17} className="text-amber-400" /> 새 매물 올리기</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SellerAnalyticsChart
              boostedCount={boostedCount}
              totalViews={1480 + boostedCount * 420}
              dealsCount={deals.length}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
          {[
            { id: 'deals', label: `에스크로 거래 · 정산 (${deals.length})`, icon: Wallet },
            { id: 'listings', label: `매물 관리 & 상위부스트 (${manageableListings.length})`, icon: ClipboardList },
            { id: 'inquiries', label: `방문 예약 & 신고 (${inquiries.length})`, icon: MessageSquare },
            { id: 'post', label: editingId ? '매물 수정 중' : '신규 매물 등록', icon: PlusCircle }
          ].map((tb) => {
            const Icon = tb.icon
            return (
              <button
                key={tb.id}
                onClick={() => setActiveTab(tb.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition ${
                  activeTab === tb.id
                    ? 'bg-slate-900 text-white shadow'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                <Icon size={15} /> {tb.label}
              </button>
            )
          })}
        </div>

        {/* Tab 1: Escrow Deals & Settlements */}
        {activeTab === 'deals' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-800">실시간 에스크로 계약 · 예치금 정산 현황</h2>
              <span className="text-xs text-slate-500">임차인이 결제·전자서명 시 이곳에 즉시 표시됩니다</span>
            </div>
            {deals.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Wallet size={32} className="mx-auto text-slate-300" />
                <p className="text-sm font-extrabold text-slate-700">접수된 에스크로 계약이 아직 없습니다.</p>
                <p className="text-xs text-slate-400">임차인이 매물 상세 화면에서 [에스크로 즉시 거래]를 진행하면 실시간 정산 파이프라인이 생성됩니다.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {deals.map((deal) => (
                  <div key={deal.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-black bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                          {deal.status === 'settled' ? '정산 완료' : deal.status === 'refund_requested' ? '환불 처리' : '에스크로 예치 · 서명 완료'}
                        </span>
                        <span className="text-xs font-mono text-slate-400">{deal.id}</span>
                      </div>
                      <p className="text-sm font-black text-slate-900">{deal.listingTitle}</p>
                      <p className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1 font-bold text-teal-800"><FileText size={12} /> 임차인: {deal.buyerName} ({deal.buyerContact})</span>
                        <span>입주일: {deal.moveInDate}</span>
                        <span className="font-black text-slate-900">예치금 ₩{Number(deal.escrowAmountKrw || 0).toLocaleString()}</span>
                      </p>
                    </div>
                    {deal.status !== 'settled' && deal.status !== 'refund_requested' && (
                      <button
                        type="button"
                        onClick={() => onUpdateDealStatus?.(deal.id, 'settled')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shrink-0"
                      >
                        ✓ 입주 확인 & 정산 완료 처리
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Manage Listings + 1-Click Paid Top Boost */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-800">보유 매물 관리 & 1클릭 상위노출 부스트</h2>
              <button onClick={() => setActiveTab('post')} className="text-xs font-extrabold bg-teal-700 text-white px-3 py-1.5 rounded-xl hover:bg-teal-800">
                + 새 매물 올리기
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {manageableListings.map((item) => {
                const isContracted = item.status === 'contracted'
                const tier = getListingBoostTier(item, commerceState)
                const isUserOwn = Boolean(item.isUserCreated)
                return (
                  <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.image_url || PRESET_IMAGES[0]}
                        alt={item.title}
                        className="w-20 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {tier === 'super_top' && (
                            <span className="text-[10px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                              👑 SUPER TOP 1순위
                            </span>
                          )}
                          {tier === 'featured' && (
                            <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                              ⚡ 추천 상위노출
                            </span>
                          )}
                          <span className="text-xs font-bold text-teal-700">{item.city} · {item.roomCount}</span>
                        </div>
                        <h3 className={`text-sm font-black ${isContracted ? 'line-through text-slate-400' : 'text-slate-900'}`}>{item.title}</h3>
                        <p className="text-xs text-slate-600 font-semibold">
                          보증금 {item.deposit} / 월세 {item.monthly_rent}만원 · {item.neighborhood}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onStartCheckout?.({
                            type: 'listing_boost',
                            title: '👑 SUPER TOP 최상단 1순위 고정 (14일)',
                            subtitle: `대상 매물: ${item.title}`,
                            amountKrw: 49000,
                            meta: { listingId: item.id, tier: 'super_top', days: 14 }
                          })
                        }
                        className="px-3 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm transition"
                      >
                        <Rocket size={13} /> {tier === 'super_top' ? '부스트 연장' : 'SUPER TOP 등록'}
                      </button>

                      {isUserOwn && (
                        <>
                          <button onClick={() => handleStartEdit(item)} className="px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 flex items-center gap-1">
                            <Pencil size={13} /> 수정
                          </button>
                          <button onClick={() => handleToggleListingStatus(item)} className="px-3 py-2 rounded-xl text-xs font-bold border border-teal-300 bg-teal-50 text-teal-800">
                            {isContracted ? '모집 재개' : '거래완료'}
                          </button>
                          <button onClick={() => handleDeleteListing(item)} className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200">
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Inquiries */}
        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-800">방문 예약 & 매물 신고 접수함</h2>
            </div>
            {loadingInquiries ? (
              <div className="p-10 text-center text-sm text-slate-400">내역을 불러오는 중...</div>
            ) : inquiries.length === 0 ? (
              <div className="p-10 text-center text-sm font-bold text-slate-500">접수된 방문 예약이 없습니다.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${inq.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {inq.status === 'confirmed' ? '처리 완료' : '신규 접수'}
                      </span>
                      <p className="text-sm font-black text-slate-900">{inq.listing_title}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-semibold text-teal-800"><Phone size={12} /> {inq.tenant_contact}</span>
                        <span className="flex items-center gap-1"><Calendar size={12} /> {inq.preferred_date}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleInquiryStatus(inq)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800 flex items-center gap-1.5 shrink-0"
                    >
                      <CheckCircle2 size={14} /> {inq.status === 'confirmed' ? '대기로 변경' : '확정 처리'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Post New Listing (Zero-Key OSM Nominatim + Optional Paid Boost) */}
        {activeTab === 'post' && (
          <form onSubmit={handlePostSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4 text-xs max-w-3xl">
            <h2 className="text-base font-black text-slate-900 border-b pb-3">
              {editingId ? '등록 매물 수정' : '신규 매물 등록 (Zero-Key 무료 주소·좌표 자동 변환)'}
            </h2>

            <div>
              <label className="font-bold text-slate-700 block mb-1">매물 제목 *</label>
              <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="예: [에스크로 즉시거래] 홍대입구 도보 4분 신축 풀옵션 원룸" className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-teal-600" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">도시/지역</label>
                <select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className="w-full p-2.5 border rounded-xl">
                  {Object.keys(CITY_COORDS).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">도로명 / 동 상세위치 (무료 OSM 지오코딩)</label>
                <div className="flex gap-1.5">
                  <input value={f.neighborhood} onChange={(e) => setF({ ...f, neighborhood: e.target.value })} placeholder="예: 마포구 연남동" className="flex-1 p-2.5 border rounded-xl" />
                  <button type="button" onClick={handleAddressLookup} disabled={addrLoading} className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1 whitespace-nowrap">
                    <Search size={13} /> {addrLoading ? '조회중...' : '무료 좌표·영문변환'}
                  </button>
                </div>
                {engAddr && (
                  <p className="text-[11px] text-teal-700 font-semibold mt-1 truncate">
                    ✓ {engAddr} {resolvedGeo ? `(${resolvedGeo.lat.toFixed(4)}, ${resolvedGeo.lng.toFixed(4)})` : ''}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">지하철역</label>
                <input value={f.subway} onChange={(e) => setF({ ...f, subway: e.target.value })} className="w-full p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">거래유형</label>
                <select value={f.transType} onChange={(e) => setF({ ...f, transType: e.target.value })} className="w-full p-2.5 border rounded-xl">
                  {['월세', '전세', '단기임대'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">방 구조</label>
                <select value={f.roomType} onChange={(e) => setF({ ...f, roomType: e.target.value })} className="w-full p-2.5 border rounded-xl">
                  {['원룸', '투룸', '오피스텔', '아파트'].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">보증금(만원)</label>
                <input type="number" value={f.deposit} onChange={(e) => setF({ ...f, deposit: e.target.value })} className="w-full p-2.5 border rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">월세 / 관리비</label>
                <div className="flex gap-1.5">
                  <input type="number" value={f.rent} onChange={(e) => setF({ ...f, rent: e.target.value })} className="w-1/2 p-2.5 border rounded-xl" />
                  <input type="number" value={f.fee} onChange={(e) => setF({ ...f, fee: e.target.value })} className="w-1/2 p-2.5 border rounded-xl" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">전용 {f.areaM2}m² ({(Number(f.areaM2 || 0) / 3.3058).toFixed(1)}평)</label>
                <input type="number" step="0.1" value={f.areaM2} onChange={(e) => setF({ ...f, areaM2: e.target.value })} className="w-full p-2.5 border rounded-xl" />
              </div>
            </div>

            {/* Optional Paid Top Boost Selection on Registration */}
            {!editingId && (
              <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-3.5 space-y-2">
                <p className="font-black text-amber-950 flex items-center gap-1.5">
                  <Rocket size={14} className="text-amber-600" /> 상위 매물 노출 부스트 선택 (선택사항)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'none', title: '일반 등록 (무료)', sub: '기본 지도·목록 노출' },
                    { id: 'featured', title: '⚡ 추천 상위노출 (₩19,000)', sub: '7일 상단 고정 · 2.6x 조회' },
                    { id: 'super_top', title: '👑 SUPER TOP (₩49,000)', sub: '14일 1순위 · 골드 크라운 핀' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setF({ ...f, boostOption: opt.id })}
                      className={`text-left p-2.5 rounded-xl border transition ${
                        f.boostOption === opt.id
                          ? 'bg-slate-900 text-amber-300 border-slate-900 shadow'
                          : 'bg-white text-slate-700 border-amber-200 hover:border-amber-400'
                      }`}
                    >
                      <p className="font-black text-[11px]">{opt.title}</p>
                      <p className={`text-[10px] mt-0.5 ${f.boostOption === opt.id ? 'text-slate-300' : 'text-slate-500'}`}>{opt.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Photo Upload */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">방 사진 ({photos.length}/8장)</label>
                <button
                  type="button"
                  onClick={() => setPhotos(PRESET_IMAGES.map((url, idx) => ({ id: `s-${idx}`, url, file: null, isSample: true })))}
                  className="text-[11px] bg-white px-2.5 py-1 rounded-lg border font-bold text-slate-700"
                >
                  샘플 사진 채우기
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="h-20 rounded-xl border-2 border-dashed border-teal-500/60 bg-white hover:bg-teal-50 flex flex-col items-center justify-center cursor-pointer text-teal-800">
                  <ImagePlus size={18} />
                  <span className="text-[11px] font-bold mt-1">사진 추가</span>
                  <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
                </label>
                {photos.map((p, idx) => (
                  <div key={p.id} className={`relative h-20 rounded-xl overflow-hidden border-2 ${idx === 0 ? 'border-teal-600' : 'border-slate-200'}`}>
                    <img src={p.url} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== p.id))} className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded-full">
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">매물 설명</label>
                <button type="button" onClick={handleTranslate} className="text-teal-700 font-bold flex items-center gap-1 text-[11px] bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                  <Sparkles size={12} /> 6개국어 자동 번역
                </button>
              </div>
              <textarea rows={2} value={f.descKr} onChange={(e) => setF({ ...f, descKr: e.target.value })} className="w-full p-2.5 border rounded-xl" />
            </div>

            <button type="submit" disabled={submitting} className="w-full py-3 bg-gradient-to-r from-teal-700 to-emerald-600 hover:from-teal-800 hover:to-emerald-700 text-white font-black rounded-xl shadow text-sm flex items-center justify-center gap-2">
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {f.boostOption !== 'none' && !editingId ? '매물 등록 후 상위 부스트 결제 진행' : '매물 등록 완료'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
