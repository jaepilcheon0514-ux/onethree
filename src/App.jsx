import React, { useState, useEffect, useMemo } from 'react'
import {
  Map, List, ShieldCheck, LayoutDashboard, ArrowLeft, BookOpen, Scale, X, Plane,
  Crown, Wallet, Sparkles, CheckCircle2
} from 'lucide-react'
import { KOREA_LISTINGS } from './data/koreaListings'
import { fetchCloudListings, parseListingImages } from './lib/supabase'
import { SUPPORTED_LANGS, LANG_STORAGE_KEY, detectInitialLang, getT } from './lib/i18n'
import { fetchLiveExchangeRates } from './lib/freeApis'
import {
  loadCommerceState,
  saveCommerceState,
  hasVipListingAccess,
  getListingBoostTier,
  getBoostRankScore,
  syncCommerceRecordToServer
} from './lib/commerceStore'
import { OneThreeLogo } from './components/DrawnVisuals'
import KoreaMap from './components/KoreaMap'
import FilterBar, { HUB_FILTERS } from './components/FilterBar'
import RealtorPortal from './components/RealtorPortal'
import ListingModal from './components/ListingModal'
import ListingCard from './components/ListingCard'
import CompareModal from './components/CompareModal'
import ExpatGuideModal from './components/ExpatGuideModal'
import TravelPlannerModal from './components/TravelPlannerModal'
import MembershipHubModal from './components/MembershipHubModal'
import PaymentCheckoutModal from './components/PaymentCheckoutModal'
import MyDealsModal from './components/MyDealsModal'
import AboutPage from './pages/about/page'

const AGENT_KEY = 'onethree_realtor_session'
const WISH_KEY = 'onethree_wishlist'
const RECENT_KEY = 'onethree_recent_viewed'
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=200&q=80'

const DEFAULT_FILTERS = {
  city: '전체',
  keyword: '',
  transType: '전체',
  roomType: '전체',
  maxRent: 200,
  maxDeposit: 5000,
  expatTags: [],
  hub: ''
}

const REGION_CITIES = {
  capital: ['서울', '인천', '경기'],
  chungcheong: ['대전', '충남', '충북', '세종'],
  gyeongbuk: ['대구', '경북'],
  gyeongnam: ['부산', '경남', '울산'],
  jeolla: ['광주', '전남', '전북'],
  jeju: ['제주']
}

const BASE_LISTINGS = KOREA_LISTINGS.map((item) => ({
  ...item,
  title: item.title || `[${item.district}] ${item.neighborhood} ${item.roomCount || ''}`.trim()
}))

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [page, setPage] = useState('tenant')
  const [lang, setLang] = useState(() => detectInitialLang())
  const [currency, setCurrency] = useState('KRW')
  const [fxData, setFxData] = useState({ rates: null, isLive: false })
  const [agent, setAgent] = useState(() => readStorage(AGENT_KEY, null))
  const [cloudListings, setCloudListings] = useState([])
  const [commerceState, setCommerceState] = useState(() => loadCommerceState())

  const [wishlist, setWishlist] = useState(() => {
    const saved = readStorage(WISH_KEY, [])
    return Array.isArray(saved) ? saved : []
  })
  const [wishlistOnly, setWishlistOnly] = useState(false)
  const [recentIds, setRecentIds] = useState(() => {
    const saved = readStorage(RECENT_KEY, [])
    return Array.isArray(saved) ? saved : []
  })
  const [recentOnly, setRecentOnly] = useState(false)
  const [vipOnly, setVipOnly] = useState(false)
  const [compareIds, setCompareIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [travelOpen, setTravelOpen] = useState(false)
  const [membershipModal, setMembershipModal] = useState({ open: false, tab: 'buyer' })
  const [dealsOpen, setDealsOpen] = useState(false)
  const [checkoutOrder, setCheckoutOrder] = useState(null)
  const [toast, setToast] = useState('')

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sortBy, setSortBy] = useState('recommended')
  const [selectedRegion, setSelectedRegion] = useState('all')
  const [districtKeywords, setDistrictKeywords] = useState([])
  const [selectedListing, setSelectedListing] = useState(null)
  const [hoveredListingId, setHoveredListingId] = useState(null)
  const [mobileView, setMobileView] = useState('list')

  const t = getT(lang)
  const vipAccess = hasVipListingAccess(commerceState)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 4200)
  }

  useEffect(() => {
    document.title = 'OneThree · World #1 Global Real Estate & Escrow Platform'
    const htmlLangMap = { KR: 'ko', EN: 'en', VN: 'vi', TH: 'th', CN: 'zh-CN', UZ: 'uz' }
    document.documentElement.lang = htmlLangMap[lang] || 'ko'
  }, [lang])

  useEffect(() => {
    fetchLiveExchangeRates().then((data) => setFxData(data))
  }, [])

  const loadCloudData = async () => {
    try {
      const rows = await fetchCloudListings()
      setCloudListings(Array.isArray(rows) ? rows : [])
    } catch {
      // Standalone zero-key mode works seamlessly with localStorage + BASE_LISTINGS
    }
  }

  useEffect(() => {
    loadCloudData()
  }, [])

  const updateCommerce = (updater) => {
    setCommerceState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveCommerceState(next)
      return next
    })
  }

  const handleCheckoutComplete = ({ order, paymentRecord, dealRecord }) => {
    updateCommerce((prev) => {
      const next = {
        ...prev,
        payments: [paymentRecord, ...(prev.payments || [])]
      }
      if (order.type === 'buyer_plan' && order.meta?.planId) {
        next.buyerPlan = order.meta.planId
      } else if (order.type === 'seller_plan' && order.meta?.planId) {
        next.sellerPlan = order.meta.planId
      } else if (order.type === 'buyer_pass' && order.meta?.passId) {
        const set = new Set([...(prev.buyerPasses || []), order.meta.passId])
        next.buyerPasses = Array.from(set)
      } else if (order.type === 'listing_boost' && order.meta?.listingId) {
        const exp = new Date(Date.now() + (order.meta.days || 14) * 86400000).toISOString().slice(0, 10)
        next.boostedListings = {
          ...(prev.boostedListings || {}),
          [String(order.meta.listingId)]: {
            tier: order.meta.tier || 'super_top',
            expiresAt: exp,
            boostedAt: new Date().toISOString().slice(0, 10)
          }
        }
      } else if (order.type === 'escrow_deal' && dealRecord) {
        next.deals = [dealRecord, ...(prev.deals || [])]
      }
      return next
    })

    syncCommerceRecordToServer('event', { order, paymentRecord, dealRecord })
    showToast(`✓ ${order.title} 결제가 완료되어 즉시 적용되었습니다!`)
  }

  const handleUpdateDealStatus = (dealId, status) => {
    updateCommerce((prev) => ({
      ...prev,
      deals: (prev.deals || []).map((d) => (d.id === dealId ? { ...d, status } : d))
    }))
    syncCommerceRecordToServer('deal-status', { dealId, status })
    showToast(status === 'settled' ? '✓ 입주 확인 및 임대인 정산이 완료되었습니다.' : '✓ 에스크로 안심 환불 요청이 접수되었습니다.')
  }

  const allListings = useMemo(() => [...cloudListings, ...BASE_LISTINGS], [cloudListings])

  const activeEscrowListingIds = useMemo(
    () => new Set((commerceState.deals || []).filter((d) => d.status !== 'refund_requested').map((d) => String(d.listingId))),
    [commerceState.deals]
  )

  const filteredListings = useMemo(() => {
    const filtered = allListings.filter((item) => {
      if (!item) return false
      if (wishlistOnly && !wishlist.includes(item.id)) return false
      if (recentOnly && !recentIds.includes(item.id)) return false
      if (vipOnly && !item.isVipExclusive) return false

      if (selectedRegion !== 'all') {
        const cities = REGION_CITIES[selectedRegion] || []
        if (!cities.some((c) => (item.city || '').includes(c))) return false
      }

      if (districtKeywords.length > 0) {
        const dBlob = `${item.title || ''} ${item.city || ''} ${item.district || ''} ${item.neighborhood || ''} ${item.subway || ''}`.toLowerCase()
        if (!districtKeywords.some((kw) => dBlob.includes(kw.toLowerCase()))) return false
      }

      if (filters.city !== '전체' && !(item.city || '').includes(filters.city)) return false

      if (filters.hub) {
        const hubConfig = HUB_FILTERS.find((h) => h.id === filters.hub)
        if (hubConfig) {
          const hubBlob = `${item.title || ''} ${item.city || ''} ${item.district || ''} ${item.neighborhood || ''} ${item.subway || ''}`.toLowerCase()
          if (!hubConfig.keywords.some((kw) => hubBlob.includes(kw.toLowerCase()))) return false
        }
      }

      if (filters.transType !== '전체' && (item.transaction_type || item.transType) !== filters.transType) return false

      if (filters.roomType !== '전체') {
        const r = item.roomCount || item.roomType || ''
        const p = item.property_type || ''
        const matchRoom =
          r === filters.roomType ||
          (filters.roomType === '원룸' && p === 'Studio') ||
          (filters.roomType === '오피스텔' && p === 'Officetel') ||
          (filters.roomType === '아파트' && p === 'Apartment')
        if (!matchRoom) return false
      }

      if (Number(item.monthly_rent || 0) > Number(filters.maxRent ?? 200)) return false
      if (Number(filters.maxDeposit ?? 5000) < 5000 && Number(item.deposit || 0) > Number(filters.maxDeposit)) return false

      if ((filters.keyword || '').trim()) {
        const q = filters.keyword.trim().toLowerCase()
        const blob = `${item.title || ''} ${item.city || ''} ${item.district || ''} ${item.neighborhood || ''} ${item.subway || ''}`.toLowerCase()
        if (!blob.includes(q)) return false
      }

      if (Array.isArray(filters.expatTags) && filters.expatTags.length > 0) {
        const tagText = `${(item.tags || []).join(' ')} ${item.expat_tags || ''} ${item.transaction_type || ''}`.toLowerCase()
        const hasAll = filters.expatTags.every((chip) => {
          if (chip === 'Short-Term') return tagText.includes('short') || tagText.includes('단기')
          if (chip === 'No Guarantor') return tagText.includes('무보증') || tagText.includes('no guarantor') || Number(item.deposit || 0) <= 200
          return tagText.includes(chip.toLowerCase())
        })
        if (!hasAll) return false
      }

      return true
    })

    const sorted = [...filtered]
    if (sortBy === 'recommended') {
      sorted.sort((a, b) => {
        const rankDiff =
          getBoostRankScore(getListingBoostTier(b, commerceState)) -
          getBoostRankScore(getListingBoostTier(a, commerceState))
        if (rankDiff !== 0) return rankDiff
        return Number(b.safetyScore || 90) - Number(a.safetyScore || 90)
      })
    } else if (sortBy === 'safetyDesc') {
      sorted.sort((a, b) => Number(b.safetyScore || 90) - Number(a.safetyScore || 90))
    } else if (sortBy === 'totalCostAsc') {
      sorted.sort(
        (a, b) =>
          Number(a.monthly_rent || 0) + Number(a.maintenance_fee || 0) -
          (Number(b.monthly_rent || 0) + Number(b.maintenance_fee || 0))
      )
    } else if (sortBy === 'rentAsc') {
      sorted.sort((a, b) => Number(a.monthly_rent || 0) - Number(b.monthly_rent || 0))
    } else if (sortBy === 'depositAsc') {
      sorted.sort((a, b) => Number(a.deposit || 0) - Number(b.deposit || 0))
    } else if (sortBy === 'areaDesc') {
      sorted.sort((a, b) => Number(b.area_m2 || 0) - Number(a.area_m2 || 0))
    }
    return sorted
  }, [allListings, wishlistOnly, wishlist, recentOnly, recentIds, vipOnly, selectedRegion, districtKeywords, filters, sortBy, commerceState])

  const compareItems = useMemo(
    () => allListings.filter((item) => compareIds.includes(item.id)),
    [allListings, compareIds]
  )

  const handleOpenListing = (listing) => {
    if (!listing) return
    setSelectedListing(listing)
    if (listing.id) {
      const next = [listing.id, ...recentIds.filter((id) => id !== listing.id)].slice(0, 15)
      setRecentIds(next)
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    }
  }

  const handleToggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 3) {
        showToast('방 비교하기는 최대 3개까지 선택할 수 있습니다.')
        return prev
      }
      return [...prev, id]
    })
  }

  const handleSetFilters = (next) => {
    if (next.city !== filters.city || next.hub !== filters.hub) {
      setSelectedRegion('all')
      setDistrictKeywords([])
    }
    setFilters(next)
  }

  const handleSelectRegion = (reg) => {
    setSelectedRegion(reg)
    setDistrictKeywords([])
    setFilters((prev) => ({ ...prev, city: '전체', hub: '' }))
  }

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS)
    setSelectedRegion('all')
    setDistrictKeywords([])
    setWishlistOnly(false)
    setRecentOnly(false)
    setVipOnly(false)
    setSortBy('recommended')
  }

  const toggleWishlist = (id) => {
    const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id]
    setWishlist(next)
    localStorage.setItem(WISH_KEY, JSON.stringify(next))
  }

  const handleSelectLang = (nextLang) => {
    setLang(nextLang)
    try { localStorage.setItem(LANG_STORAGE_KEY, nextLang) } catch { /* ignore */ }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden">
      {/* Global Toast */}
      {toast && (
        <div className="fixed top-16 right-4 z-[80] bg-slate-950 text-white border border-teal-500/60 px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-extrabold flex items-center gap-2">
          <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* World-Class Architectural Header */}
      <header className="bg-slate-950 text-white border-b border-slate-800 px-3 sm:px-5 h-auto min-h-[58px] lg:h-[60px] flex items-center z-40 shrink-0 py-2 lg:py-0">
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => { setPage('tenant'); handleReset() }}
          >
            <OneThreeLogo size={34} />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-black tracking-tight text-white">OneThree</span>
                <span className="text-[9px] font-black uppercase tracking-widest bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 px-1.5 py-0.5 rounded">
                  GLOBAL #1
                </span>
              </div>
              <p className="hidden sm:block text-[10px] text-slate-400 font-medium -mt-0.5">
                Zero-Key Live Proptech · Escrow Brokerage
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {page !== 'realtor' && (
              <>
                {/* Language Switcher */}
                <div className="flex items-center bg-slate-900 p-0.5 rounded-xl text-[11px] font-bold border border-slate-800">
                  {SUPPORTED_LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => handleSelectLang(l)}
                      className={`px-1.5 sm:px-2 py-1 rounded-lg transition ${
                        lang === l ? 'bg-teal-600 text-white shadow' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                {/* VIP Membership & Boost Hub Button */}
                <button
                  type="button"
                  onClick={() => setMembershipModal({ open: true, tab: 'buyer' })}
                  className="flex items-center gap-1.5 font-black text-xs px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 shadow transition"
                >
                  <Crown size={13} />
                  <span>
                    {commerceState.buyerPlan === 'black'
                      ? 'BLACK VIP'
                      : commerceState.buyerPlan === 'prime'
                      ? 'PRIME 이용중'
                      : 'VIP · 상위부스트'}
                  </span>
                </button>

                {/* My Escrow Deals & Wallet */}
                <button
                  type="button"
                  onClick={() => setDealsOpen(true)}
                  className="flex items-center gap-1.5 font-bold text-xs px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-200 border border-slate-700 transition"
                >
                  <Wallet size={13} />
                  <span className="hidden sm:inline">내 거래·에스크로</span>
                  {(commerceState.deals?.length || 0) > 0 && (
                    <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-1.5 rounded-full">
                      {commerceState.deals.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setTravelOpen(true)}
                  className="hidden md:flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-800 transition"
                >
                  <Plane size={13} />
                  <span>{t.travelBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="hidden md:flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
                >
                  <BookOpen size={13} className="text-teal-400" />
                  <span>{t.guide}</span>
                </button>
              </>
            )}

            {page === 'realtor' ? (
              <button
                type="button"
                onClick={() => setPage('tenant')}
                className="flex items-center gap-1.5 bg-teal-600 text-white hover:bg-teal-500 font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition"
              >
                <ArrowLeft size={14} /> 매물 탐색으로 돌아가기
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPage('realtor')}
                className={`flex items-center gap-1.5 font-extrabold text-xs px-3 py-1.5 rounded-xl transition ${
                  agent
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-teal-700 hover:bg-teal-600 text-white border border-teal-500/40'
                }`}
              >
                {agent ? <LayoutDashboard size={14} /> : <ShieldCheck size={14} />}
                <span>{agent ? '판매자·중개 스튜디오' : '판매자·중개 등록'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {page === 'realtor' ? (
        <RealtorPortal
          agent={agent}
          onLoginSuccess={(agentData) => {
            setAgent(agentData)
            localStorage.setItem(AGENT_KEY, JSON.stringify(agentData))
          }}
          onLogout={() => {
            setAgent(null)
            localStorage.removeItem(AGENT_KEY)
          }}
          onBackToTenant={() => setPage('tenant')}
          cloudListings={cloudListings}
          allListings={allListings}
          onListingsChanged={loadCloudData}
          commerceState={commerceState}
          onStartCheckout={(order) => setCheckoutOrder(order)}
          onUpdateDealStatus={handleUpdateDealStatus}
          onOpenSellerMembership={() => setMembershipModal({ open: true, tab: 'seller' })}
        />
      ) : (
        <>
          {page === 'tenant' && (
            <FilterBar
              filters={filters}
              setFilters={handleSetFilters}
              wishlistOnly={wishlistOnly}
              setWishlistOnly={setWishlistOnly}
              wishlistCount={wishlist.length}
              recentOnly={recentOnly}
              setRecentOnly={setRecentOnly}
              recentCount={recentIds.length}
              vipOnly={vipOnly}
              setVipOnly={setVipOnly}
              compareCount={compareIds.length}
              onOpenCompare={() => setCompareOpen(true)}
              sortBy={sortBy}
              setSortBy={setSortBy}
              currency={currency}
              setCurrency={setCurrency}
              onReset={handleReset}
              lang={lang}
            />
          )}

          {/* Split Screen: Left Feed + Right Interactive Map */}
          <main className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-146px)] min-w-0">
            <section
              className={`${
                mobileView === 'list' ? 'flex' : 'hidden'
              } lg:flex flex-col w-full lg:w-[440px] shrink-0 lg:h-full border-r border-slate-200 bg-slate-50/80`}
            >
              <div className="flex-1 overflow-y-auto onethree-scroll p-3 space-y-2.5">
                {page === 'about' ? (
                  <AboutPage lang={lang} resetFilters={handleReset} onBack={() => setPage('tenant')} />
                ) : (
                  <>
                    {/* Monetization & Trust Callout Banner */}
                    <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-2xl p-3 flex items-center justify-between gap-2 shadow-sm border border-teal-800/50">
                      <div className="min-w-0">
                        <p className="text-[10px] font-black text-amber-300 flex items-center gap-1">
                          <Sparkles size={11} /> {vipAccess ? 'VIP 멤버십 활성화됨 · 전 매물 열람 가능' : '에스크로 100% 보증 · VIP 시크릿 급매'}
                        </p>
                        <p className="text-[11px] text-slate-300 truncate mt-0.5">
                          {vipAccess
                            ? 'AI 등기부 리포트 및 VIP 오프마켓 매물이 모두 잠금해제되었습니다.'
                            : 'Prime 구독 또는 단건 패스로 시크릿 급매 & 상위 등록을 이용하세요.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMembershipModal({ open: true, tab: vipAccess ? 'seller' : 'buyer' })}
                        className="px-2.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-black rounded-lg shrink-0 transition"
                      >
                        {vipAccess ? '상위등록' : '혜택 보기'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between px-1">
                      <h2 className="text-xs font-black text-slate-800">
                        {t.listingsHeader} ({filteredListings.length}{t.unitCount})
                      </h2>
                      <span className="text-[10px] font-bold text-slate-500">
                        {fxData.isLive ? '🟢 실시간 무료 환율 연동' : '⚡ Zero-Key 즉시 거래 모드'}
                      </span>
                    </div>

                    {filteredListings.length === 0 ? (
                      <div className="bg-white rounded-2xl border p-8 text-center text-slate-500 text-xs space-y-2">
                        <p>{t.noResults}</p>
                        <button type="button" onClick={handleReset} className="text-xs font-bold text-teal-700 underline px-3 py-1">
                          {t.resetFilters}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5 pb-20 lg:pb-3">
                        {filteredListings.map((item) => (
                          <ListingCard
                            key={item.id}
                            listing={item}
                            onSelect={() => handleOpenListing(item)}
                            isWishlisted={wishlist.includes(item.id)}
                            onToggleWishlist={toggleWishlist}
                            isCompared={compareIds.includes(item.id)}
                            onToggleCompare={handleToggleCompare}
                            isHighlighted={hoveredListingId === item.id}
                            onHover={setHoveredListingId}
                            lang={lang}
                            currency={currency}
                            rates={fxData.rates}
                            boostTier={getListingBoostTier(item, commerceState)}
                            hasVipAccess={vipAccess}
                            hasActiveEscrow={activeEscrowListingIds.has(String(item.id))}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Sticky Bottom Compare Dock */}
              {page === 'tenant' && compareItems.length > 0 && (
                <div className="border-t border-slate-200 bg-white px-3 py-2 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {compareItems.map((item) => {
                      const thumb = item.images?.[0] || parseListingImages(item.image_url)[0] || FALLBACK_IMG
                      return (
                        <div key={item.id} className="relative w-10 h-10 rounded-lg overflow-hidden border border-amber-400 shrink-0">
                          <img src={thumb} alt={item.title} className="w-full h-full object-cover" onError={(e) => { e.target.src = FALLBACK_IMG }} />
                          <button
                            type="button"
                            onClick={() => handleToggleCompare(item.id)}
                            className="absolute -top-0.5 -right-0.5 bg-slate-900/90 text-white rounded-full p-0.5"
                            aria-label="Remove from compare"
                          >
                            <X size={9} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => setCompareIds([])} className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 px-1.5">
                      {t.reset}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompareOpen(true)}
                      className="px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-lg flex items-center gap-1 shadow-sm"
                    >
                      <Scale size={13} /> {t.compare} ({compareItems.length}/3)
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section
              className={`${
                mobileView === 'map' ? 'block h-[calc(100vh-140px)]' : 'hidden'
              } lg:block flex-1 lg:h-[calc(100vh-146px)] p-0 lg:p-2 min-w-0`}
            >
              <KoreaMap
                listings={filteredListings}
                selectedRegion={selectedRegion}
                onSelectRegion={handleSelectRegion}
                onSelectDistrictKeywords={setDistrictKeywords}
                onSelectListing={handleOpenListing}
                hoveredListingId={hoveredListingId}
                onHoverListing={setHoveredListingId}
                lang={lang}
                currency={currency}
                rates={fxData.rates}
                commerceState={commerceState}
              />
            </section>
          </main>

          {/* Mobile Floating Toggle */}
          <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => setMobileView(mobileView === 'list' ? 'map' : 'list')}
              className="min-h-[44px] bg-slate-950 hover:bg-slate-900 text-white px-5 py-2.5 rounded-full shadow-2xl font-extrabold text-xs flex items-center gap-2 border border-teal-500/40"
            >
              {mobileView === 'list' ? (
                <>
                  <Map size={15} className="text-teal-400" /> 지도 보기
                </>
              ) : (
                <>
                  <List size={15} className="text-teal-400" /> 목록 보기
                </>
              )}
            </button>
          </div>
        </>
      )}

      {selectedListing && (
        <ListingModal
          listing={selectedListing}
          initialLang={lang}
          currency={currency}
          rates={fxData.rates}
          commerceState={commerceState}
          onClose={() => setSelectedListing(null)}
          onStartCheckout={(order) => setCheckoutOrder(order)}
          onOpenMembership={(tab) => setMembershipModal({ open: true, tab: tab || 'buyer' })}
        />
      )}

      {compareOpen && (
        <CompareModal
          items={compareItems}
          onClose={() => setCompareOpen(false)}
          onRemove={handleToggleCompare}
          onSelectListing={handleOpenListing}
          lang={lang}
        />
      )}

      <MembershipHubModal
        isOpen={membershipModal.open}
        initialTab={membershipModal.tab}
        commerceState={commerceState}
        listings={allListings}
        onClose={() => setMembershipModal({ ...membershipModal, open: false })}
        onStartCheckout={(order) => {
          setMembershipModal({ ...membershipModal, open: false })
          setCheckoutOrder(order)
        }}
      />

      <MyDealsModal
        isOpen={dealsOpen}
        commerceState={commerceState}
        onClose={() => setDealsOpen(false)}
        onUpdateDealStatus={handleUpdateDealStatus}
        onOpenMembership={(tab) => setMembershipModal({ open: true, tab })}
      />

      <PaymentCheckoutModal
        isOpen={Boolean(checkoutOrder)}
        order={checkoutOrder}
        commerceState={commerceState}
        currency={currency}
        rates={fxData.rates}
        onClose={() => setCheckoutOrder(null)}
        onComplete={handleCheckoutComplete}
      />

      <ExpatGuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} lang={lang} />

      <TravelPlannerModal
        isOpen={travelOpen}
        onClose={() => setTravelOpen(false)}
        lang={lang}
        onSelectCityListings={(city) => {
          setPage('tenant')
          setFilters((prev) => ({ ...prev, city, hub: '' }))
          setSelectedRegion('all')
          setDistrictKeywords([])
        }}
      />
    </div>
  )
}
