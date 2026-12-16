import React, { useState, useEffect, useMemo } from 'react'
import { Home, Map, List, ShieldCheck, Cloud, LayoutDashboard, ArrowLeft, BookOpen, Scale, X, Plane } from 'lucide-react'
import { KOREA_LISTINGS } from './data/koreaListings'
import { fetchCloudListings, parseListingImages } from './lib/supabase'
import { SUPPORTED_LANGS, LANG_STORAGE_KEY, detectInitialLang, getT } from './lib/i18n'
import KoreaMap from './components/KoreaMap'
import FilterBar, { HUB_FILTERS } from './components/FilterBar'
import RealtorPortal from './components/RealtorPortal'
import ListingModal from './components/ListingModal'
import ListingCard from './components/ListingCard'
import CompareModal from './components/CompareModal'
import ExpatGuideModal from './components/ExpatGuideModal'
import TravelPlannerModal from './components/TravelPlannerModal'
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
  const [agent, setAgent] = useState(() => readStorage(AGENT_KEY, null))
  const [cloudListings, setCloudListings] = useState([])
  const [cloudConnected, setCloudConnected] = useState(false)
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
  const [compareIds, setCompareIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [travelOpen, setTravelOpen] = useState(false)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sortBy, setSortBy] = useState('newest')
  const [selectedRegion, setSelectedRegion] = useState('all')
  const [districtKeywords, setDistrictKeywords] = useState([])
  const [selectedListing, setSelectedListing] = useState(null)
  const [hoveredListingId, setHoveredListingId] = useState(null)
  const [mobileView, setMobileView] = useState('list')

  const t = getT(lang)

  // Keep <html lang> and page title synchronized with active/detected country language
  useEffect(() => {
    document.title = t.pageTitle || 'OneThree'
    const htmlLangMap = { KR: 'ko', EN: 'en', VN: 'vi', TH: 'th', CN: 'zh-CN', UZ: 'uz' }
    document.documentElement.lang = htmlLangMap[lang] || 'ko'
  }, [lang, t.pageTitle])

  const handleSelectLang = (nextLang) => {
    setLang(nextLang)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang)
    } catch {
      // ignore storage errors
    }
  }

  const loadCloudData = async () => {
    try {
      const rows = await fetchCloudListings()
      setCloudListings(Array.isArray(rows) ? rows : [])
      setCloudConnected(true)
    } catch (err) {
      console.error('Supabase fetch error:', err?.message)
      setCloudConnected(false)
    }
  }

  useEffect(() => {
    loadCloudData()
  }, [])

  const allListings = useMemo(() => [...cloudListings, ...BASE_LISTINGS], [cloudListings])

  const filteredListings = useMemo(() => {
    const filtered = allListings.filter((item) => {
      if (!item) return false
      if (wishlistOnly && !wishlist.includes(item.id)) return false
      if (recentOnly && !recentIds.includes(item.id)) return false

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
          const matchedHub = hubConfig.keywords.some((kw) => hubBlob.includes(kw.toLowerCase()))
          if (!matchedHub) return false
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
          if (chip === 'No Guarantor') {
            return tagText.includes('무보증') || tagText.includes('no guarantor') || Number(item.deposit || 0) <= 200
          }
          return tagText.includes(chip.toLowerCase())
        })
        if (!hasAll) return false
      }

      return true
    })

    const sorted = [...filtered]
    if (sortBy === 'totalCostAsc') {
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
  }, [allListings, wishlistOnly, wishlist, recentOnly, recentIds, selectedRegion, districtKeywords, filters, sortBy])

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
        alert('방 비교하기는 최대 3개까지 선택할 수 있습니다.')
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
    setSortBy('newest')
  }

  const toggleWishlist = (id) => {
    const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id]
    setWishlist(next)
    localStorage.setItem(WISH_KEY, JSON.stringify(next))
  }

  const handleLoginSuccess = (agentData) => {
    setAgent(agentData)
    localStorage.setItem(AGENT_KEY, JSON.stringify(agentData))
  }

  const handleLogout = () => {
    setAgent(null)
    localStorage.removeItem(AGENT_KEY)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden">
      {/* Clean White Proptech Header */}
      <header className="bg-white border-b border-slate-200 text-slate-900 px-3 sm:px-5 h-auto min-h-[56px] lg:h-14 flex items-center z-40 shrink-0 py-2 lg:py-0">
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => { setPage('tenant'); handleReset() }}
          >
            <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center shadow-sm">
              <Home size={18} />
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900">OneThree</span>
            <span
              className={`hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                cloudConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Cloud size={11} /> {cloudConnected ? t.cloudLive : t.offlineFallback}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {page !== 'realtor' && (
              <>
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold border border-slate-200">
                  {SUPPORTED_LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => handleSelectLang(l)}
                      className={`px-1.5 sm:px-2 py-1 rounded-md transition ${
                        lang === l ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                {/* Unobtrusive Travel Planner Button */}
                <button
                  type="button"
                  onClick={() => setTravelOpen(true)}
                  className="flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition"
                >
                  <Plane size={13} className="text-sky-600" />
                  <span>{t.travelBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  <BookOpen size={13} className="text-teal-700" />
                  <span className="hidden sm:inline">{t.guide}</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setPage(page === 'about' ? 'tenant' : 'about'); handleReset() }}
                  className={`flex items-center gap-1 font-bold text-xs px-2.5 py-1.5 rounded-lg transition ${
                    page === 'about'
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <ShieldCheck size={13} className={page === 'about' ? 'text-teal-200' : 'text-teal-700'} />
                  <span>{t.about}</span>
                </button>
              </>
            )}

            {page === 'realtor' ? (
              <button
                type="button"
                onClick={() => setPage('tenant')}
                className="flex items-center gap-1.5 bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg transition"
              >
                <ArrowLeft size={14} /> {t.backToTenant}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPage('realtor')}
                className={`flex items-center gap-1.5 font-bold text-xs px-3 py-1.5 rounded-lg transition ${
                  agent
                    ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                    : 'bg-teal-700 hover:bg-teal-800 text-white'
                }`}
              >
                {agent ? <LayoutDashboard size={14} /> : <ShieldCheck size={14} />}
                {agent ? t.realtorCenter : t.realtorLogin}
              </button>
            )}
          </div>
        </div>
      </header>

      {page === 'realtor' ? (
        <RealtorPortal
          agent={agent}
          onLoginSuccess={handleLoginSuccess}
          onLogout={handleLogout}
          onBackToTenant={() => setPage('tenant')}
          cloudListings={cloudListings}
          onListingsChanged={loadCloudData}
        />
      ) : (
        <>
          {/* 2-Row Compact Filter Bar */}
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
              compareCount={compareIds.length}
              onOpenCompare={() => setCompareOpen(true)}
              sortBy={sortBy}
              setSortBy={setSortBy}
              onReset={handleReset}
              lang={lang}
            />
          )}

          {/* Full-Screen Split: Left Feed (w-[420px]) + Real South Korea Map (flex-1) */}
          <main className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-112px)] min-w-0">
            <section
              className={`${
                mobileView === 'list' ? 'flex' : 'hidden'
              } lg:flex flex-col w-full lg:w-[420px] shrink-0 lg:h-full border-r border-slate-200 bg-slate-50/70`}
            >
              <div className="flex-1 overflow-y-auto onethree-scroll p-3 space-y-2.5">
                {page === 'about' ? (
                  <AboutPage
                    lang={lang}
                    resetFilters={handleReset}
                    onBack={() => setPage('tenant')}
                  />
                ) : (
                  <>
                    <div className="bg-teal-50/80 border border-teal-100 text-teal-900 rounded-xl px-3 py-2 text-[11px] font-semibold flex items-center justify-between gap-2">
                      <span className="truncate">{t.trustBanner}</span>
                      <button
                        type="button"
                        onClick={() => setGuideOpen(true)}
                        className="text-[10px] text-teal-800 font-extrabold underline shrink-0"
                      >
                        {t.guide}
                      </button>
                    </div>

                    <div className="flex items-center justify-between px-1">
                      <h2 className="text-xs font-extrabold text-slate-800">
                        {t.listingsHeader} ({filteredListings.length}{t.unitCount})
                      </h2>
                      {cloudListings.length > 0 && (
                        <span className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                          {t.liveBadge} {cloudListings.length}{t.unitCount}
                        </span>
                      )}
                    </div>

                    {filteredListings.length === 0 ? (
                      <div className="bg-white rounded-xl border p-8 text-center text-slate-500 text-xs space-y-2">
                        <p>{t.noResults}</p>
                        <button
                          type="button"
                          onClick={handleReset}
                          className="text-xs font-bold text-teal-700 underline px-3 py-1"
                        >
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
                    <button
                      type="button"
                      onClick={() => setCompareIds([])}
                      className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 px-1.5"
                    >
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
              } lg:block flex-1 lg:h-[calc(100vh-112px)] lg:sticky lg:top-[112px] p-0 lg:p-2 min-w-0`}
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
              />
            </section>
          </main>

          {/* Mobile Floating Toggle */}
          <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => setMobileView(mobileView === 'list' ? 'map' : 'list')}
              className="min-h-[44px] bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-full shadow-xl font-bold text-xs flex items-center gap-2 border border-slate-700"
            >
              {mobileView === 'list' ? (
                <>
                  <Map size={15} className="text-teal-400" /> 🗺️ {t.mapView}
                </>
              ) : (
                <>
                  <List size={15} className="text-teal-400" /> 📋 {t.listView}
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
          onClose={() => setSelectedListing(null)}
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
