import React, { useState, useEffect, useMemo } from 'react'
import { Home, PlusCircle, LogOut, Map, List, ShieldCheck, Cloud } from 'lucide-react'
import { KOREA_LISTINGS } from './data/koreaListings'
import { fetchCloudListings } from './lib/supabase'
import KoreaMap from './components/KoreaMap'
import FilterBar from './components/FilterBar'
import RealtorAuthModal from './components/RealtorAuthModal'
import RealtorPostModal from './components/RealtorPostModal'
import ListingModal from './components/ListingModal'
import ListingCard from './components/ListingCard'

const AGENT_KEY = 'onethree_realtor_session'
const WISH_KEY = 'onethree_wishlist'

const DEFAULT_FILTERS = {
  city: '전체',
  keyword: '',
  transType: '전체',
  roomType: '전체',
  maxRent: 200,
  expatTags: []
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

export default function App() {
  const [lang, setLang] = useState('KR')
  const [agent, setAgent] = useState(() => JSON.parse(localStorage.getItem(AGENT_KEY) || 'null'))
  const [cloudListings, setCloudListings] = useState([])
  const [cloudConnected, setCloudConnected] = useState(false)
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem(WISH_KEY) || '[]'))
  const [wishlistOnly, setWishlistOnly] = useState(false)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selectedRegion, setSelectedRegion] = useState('all')
  const [selectedListing, setSelectedListing] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [postOpen, setPostOpen] = useState(false)
  const [mobileView, setMobileView] = useState('list')

  const loadCloudData = async () => {
    try {
      const rows = await fetchCloudListings()
      setCloudListings(rows)
      setCloudConnected(true)
    } catch (err) {
      console.error('Supabase fetch error:', err.message)
      setCloudConnected(false)
    }
  }

  useEffect(() => {
    loadCloudData()
  }, [])

  const allListings = useMemo(() => [...cloudListings, ...BASE_LISTINGS], [cloudListings])

  const filteredListings = useMemo(() => {
    return allListings.filter((item) => {
      if (wishlistOnly && !wishlist.includes(item.id)) return false
      if (selectedRegion !== 'all') {
        const cities = REGION_CITIES[selectedRegion] || []
        if (!cities.some((c) => (item.city || '').includes(c))) return false
      }
      if (filters.city !== '전체' && !(item.city || '').includes(filters.city)) return false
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
      if (Number(item.monthly_rent || 0) > Number(filters.maxRent || 200)) return false
      if (filters.keyword.trim()) {
        const q = filters.keyword.toLowerCase()
        const blob = `${item.title} ${item.city} ${item.district} ${item.neighborhood} ${item.subway}`.toLowerCase()
        if (!blob.includes(q)) return false
      }
      if (filters.expatTags.length > 0) {
        const tagText = `${(item.tags || []).join(' ')} ${item.expat_tags || ''} ${item.transaction_type || ''}`.toLowerCase()
        const hasAll = filters.expatTags.every((chip) =>
          chip === 'Short-Term'
            ? tagText.includes('short') || tagText.includes('단기')
            : tagText.includes(chip.toLowerCase())
        )
        if (!hasAll) return false
      }
      return true
    })
  }, [allListings, wishlistOnly, wishlist, selectedRegion, filters])

  const handleSetFilters = (next) => {
    if (next.city !== filters.city) setSelectedRegion('all')
    setFilters(next)
  }

  const handleSelectRegion = (reg) => {
    setSelectedRegion(reg)
    setFilters((prev) => ({ ...prev, city: '전체' }))
  }

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS)
    setSelectedRegion('all')
    setWishlistOnly(false)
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

  const handleAddListing = (newListing) => {
    if (newListing) {
      setCloudListings((prev) => [newListing, ...prev.filter((x) => x.id !== newListing.id)])
    } else {
      loadCloudData()
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden">
      <header className="bg-teal-900 text-white px-4 py-3 shadow-md z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
            <Home className="text-teal-300" size={24} />
            <span className="text-lg font-extrabold tracking-tight">OneThree</span>
            <span className={`hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-semibold ${cloudConnected ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40' : 'bg-teal-800 text-teal-200'}`}>
              <Cloud size={11} /> {cloudConnected ? 'Cloud DB Live' : 'Connecting...'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-teal-950/60 p-0.5 rounded-lg text-xs font-bold border border-teal-700">
              {['KR', 'EN'].map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`px-2.5 py-1 rounded ${lang === l ? 'bg-teal-500 text-white' : 'text-teal-200'}`}>
                  {l}
                </button>
              ))}
            </div>

            {agent ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden md:inline-flex items-center gap-1 text-xs bg-teal-800 px-2.5 py-1.5 rounded-lg text-teal-100">
                  <ShieldCheck size={14} className="text-amber-400" /> {agent.id || '공인중개사'}
                </span>
                <button onClick={() => setPostOpen(true)} className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs px-3 py-2 rounded-lg shadow transition">
                  <PlusCircle size={15} /> {lang === 'EN' ? 'Post Listing' : '+ 매물 올리기'}
                </button>
                <button onClick={handleLogout} title="로그아웃" className="p-2 bg-teal-800 hover:bg-teal-700 rounded-lg text-teal-200">
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <button onClick={() => setAuthOpen(true)} className="flex items-center gap-1.5 bg-white text-teal-900 hover:bg-teal-50 font-bold text-xs px-3 py-2 rounded-lg shadow transition">
                <ShieldCheck size={15} className="text-teal-700" />
                {lang === 'EN' ? 'Agent Login' : '공인중개사 로그인'}
              </button>
            )}
          </div>
        </div>
      </header>

      <FilterBar
        filters={filters}
        setFilters={handleSetFilters}
        wishlistOnly={wishlistOnly}
        setWishlistOnly={setWishlistOnly}
        wishlistCount={wishlist.length}
        onReset={handleReset}
        lang={lang}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto lg:grid lg:grid-cols-12 gap-4 p-3 lg:p-4">
        <section className={`${mobileView === 'list' ? 'block' : 'hidden'} lg:block lg:col-span-5 lg:h-[calc(100vh-175px)] lg:overflow-y-auto pr-1 space-y-3`}>
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold text-slate-800">
              {lang === 'EN' ? `Verified Listings (${filteredListings.length})` : `전국 추천 매물 (${filteredListings.length}건)`}
            </h2>
            {cloudListings.length > 0 && (
              <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                실시간 중개사 매물 {cloudListings.length}건
              </span>
            )}
          </div>

          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-xl border p-8 text-center text-slate-500 text-sm space-y-2">
              <p>{lang === 'EN' ? 'No matching properties found.' : '조건에 맞는 매물이 없습니다.'}</p>
              <button onClick={handleReset} className="text-xs font-bold text-teal-700 underline">필터 초기화</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 pb-16 lg:pb-4">
              {filteredListings.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  onSelect={setSelectedListing}
                  isWishlisted={wishlist.includes(item.id)}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
            </div>
          )}
        </section>

        <section className={`${mobileView === 'map' ? 'block h-[calc(100vh-185px)]' : 'hidden'} lg:block lg:col-span-7 lg:h-[calc(100vh-175px)] lg:sticky lg:top-28`}>
          <KoreaMap
            listings={filteredListings}
            selectedRegion={selectedRegion}
            onSelectRegion={handleSelectRegion}
            onSelectListing={setSelectedListing}
            lang={lang}
          />
        </section>
      </main>

      <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
        <button
          onClick={() => setMobileView(mobileView === 'list' ? 'map' : 'list')}
          className="bg-slate-900 text-white px-5 py-3 rounded-full shadow-xl font-bold text-xs flex items-center gap-2 border border-slate-700"
        >
          {mobileView === 'list' ? <> 지도 보기</> : <><List size={16} className="text-teal-400" /> 목록 보기</>}
        </button>
      </div>

      <RealtorAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onLoginSuccess={handleLoginSuccess} />
      <RealtorPostModal isOpen={postOpen} onClose={() => setPostOpen(false)} onAddListing={handleAddListing} agentInfo={agent} />
      {selectedListing && <ListingModal listing={selectedListing} onClose={() => setSelectedListing(null)} />}
    </div>
  )
}