import React, { useState, useRef, useEffect } from 'react'
import {
  Search, Heart, RotateCcw, ArrowUpDown, Clock, Scale, X, MapPin, SlidersHorizontal, ChevronDown, Crown
} from 'lucide-react'
import { getT } from '../lib/i18n'
import { CURRENCIES } from '../lib/freeApis'

const CITIES = ['전체', '서울', '인천', '경기', '부산', '대구', '대전', '광주', '제주']

export const HUB_FILTERS = [
  { id: 'Hongdae', labelKr: '홍대·연남', labelEn: 'Hongdae', keywords: ['홍대', '연남', 'hongdae', 'yeonnam'] },
  { id: 'Hannam', labelKr: '한남·이태원', labelEn: 'Hannam/Itaewon', keywords: ['이태원', '한남', '용산', 'itaewon', 'hannam'] },
  { id: 'Gangnam', labelKr: '강남', labelEn: 'Gangnam', keywords: ['강남', '역삼', 'gangnam'] },
  { id: 'Seongsu', labelKr: '성수·서울숲', labelEn: 'Seongsu', keywords: ['성수', '서울숲', 'seongsu'] },
  { id: 'Songdo', labelKr: '송도', labelEn: 'Songdo', keywords: ['송도', 'songdo'] },
  { id: 'KNU', labelKr: '경북대', labelEn: 'KNU', keywords: ['경북대', '산격', 'knu'] },
  { id: 'Keimyung', labelKr: '계명대', labelEn: 'Keimyung', keywords: ['계명대', '신당', '대명', 'keimyung'] },
  { id: 'Haeundae', labelKr: '해운대·마린', labelEn: 'Haeundae', keywords: ['해운대', '마린', 'haeundae'] }
]

const EXPAT_CHIPS = [
  { id: 'English', label: 'English Agent' },
  { id: 'ARC', label: 'ARC 전입가능' },
  { id: 'No Guarantor', label: '무보증·단기' },
  { id: 'Short-Term', label: 'Short-Term' },
  { id: 'Full Option', label: 'Full Option' }
]

const DEPOSIT_PRESETS = [200, 500, 1000, 2000]

export default function FilterBar({
  filters = {},
  setFilters,
  wishlistOnly,
  setWishlistOnly,
  wishlistCount = 0,
  recentOnly,
  setRecentOnly,
  recentCount = 0,
  vipOnly,
  setVipOnly,
  compareCount = 0,
  onOpenCompare,
  sortBy = 'recommended',
  setSortBy,
  currency = 'KRW',
  setCurrency,
  onReset,
  lang = 'KR'
}) {
  const [budgetOpen, setBudgetOpen] = useState(false)
  const popoverRef = useRef(null)

  const t = getT(lang)
  const activeChips = Array.isArray(filters.expatTags) ? filters.expatTags : []
  const activeHub = filters.hub || ''
  const maxRent = filters.maxRent ?? 200
  const maxDeposit = filters.maxDeposit ?? 5000
  const isKr = lang === 'KR'

  useEffect(() => {
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setBudgetOpen(false)
      }
    }
    if (budgetOpen) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [budgetOpen])

  const transOptions = [
    { value: '전체', label: t.allDeals },
    { value: '월세', label: t.dealWolse },
    { value: '전세', label: t.dealJeonse },
    { value: '단기임대', label: t.dealShort }
  ]

  const roomOptions = [
    { value: '전체', label: t.allRooms },
    { value: '원룸', label: t.roomOne },
    { value: '투룸', label: t.roomTwo },
    { value: '오피스텔', label: t.roomOfficetel },
    { value: '아파트', label: t.roomApt }
  ]

  const sortOptions = [
    { value: 'recommended', label: '👑 상위 부스트 · 추천순' },
    { value: 'safetyDesc', label: '🛡️ AI 안전점수 높은순' },
    { value: 'totalCostAsc', label: t.sortTotal },
    { value: 'rentAsc', label: t.sortRent },
    { value: 'depositAsc', label: t.sortDeposit },
    { value: 'areaDesc', label: t.sortArea }
  ]

  const toggleChip = (id) => {
    const exists = activeChips.includes(id)
    const next = exists ? activeChips.filter((tId) => tId !== id) : [...activeChips, id]
    setFilters({ ...filters, expatTags: next })
  }

  const toggleHub = (hubId) => {
    const nextHub = activeHub === hubId ? '' : hubId
    setFilters({
      ...filters,
      hub: nextHub,
      city: nextHub ? '전체' : filters.city
    })
  }

  const hasBudgetFilter = maxRent < 200 || maxDeposit < 5000
  const activeFilterCount =
    (filters.city && filters.city !== '전체' ? 1 : 0) +
    (filters.transType && filters.transType !== '전체' ? 1 : 0) +
    (filters.roomType && filters.roomType !== '전체' ? 1 : 0) +
    (hasBudgetFilter ? 1 : 0) +
    (activeHub ? 1 : 0) +
    (vipOnly ? 1 : 0) +
    activeChips.length

  return (
    <div className="bg-white/95 backdrop-blur border-b border-slate-200 px-3 lg:px-4 py-2 z-30 shadow-sm shrink-0">
      <div className="space-y-1.5">
        {/* Row 1: Search, Selectors, Budget, Sort & Live Currency */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative flex-1 min-w-[175px] max-w-xs">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={filters.keyword || ''}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder={t.searchPlaceholder}
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 focus:bg-white outline-none transition"
            />
            {filters.keyword && (
              <button
                type="button"
                onClick={() => setFilters({ ...filters, keyword: '' })}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            value={filters.city || '전체'}
            onChange={(e) => setFilters({ ...filters, city: e.target.value, hub: '' })}
            className="px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl text-slate-700 hover:border-teal-500 transition"
            aria-label="City filter"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === '전체' ? t.allCities : c}
              </option>
            ))}
          </select>

          <select
            value={filters.transType || '전체'}
            onChange={(e) => setFilters({ ...filters, transType: e.target.value })}
            className="px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl text-slate-700 hover:border-teal-500 transition"
            aria-label="Deal type filter"
          >
            {transOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={filters.roomType || '전체'}
            onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
            className="px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl text-slate-700 hover:border-teal-500 transition"
            aria-label="Room type filter"
          >
            {roomOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Deposit & Monthly Rent Range Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setBudgetOpen((prev) => !prev)}
              className={`px-2.5 py-1.5 text-xs font-bold rounded-xl border flex items-center gap-1 transition ${
                hasBudgetFilter
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal size={12} />
              <span>
                {hasBudgetFilter
                  ? `${maxDeposit < 5000 ? `≤${maxDeposit}` : '∞'} / ≤${maxRent}만`
                  : t.maxBudgetBtn}
              </span>
              <ChevronDown size={12} />
            </button>

            {budgetOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-700">{t.maxDepositLabel}</span>
                    <span className="text-teal-800">
                      {maxDeposit >= 5000 ? t.unlimited : `≤ ${maxDeposit.toLocaleString()}만원`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="5000"
                    step="100"
                    value={maxDeposit}
                    onChange={(e) => setFilters({ ...filters, maxDeposit: Number(e.target.value) })}
                    className="w-full accent-teal-700"
                  />
                  <div className="flex flex-wrap gap-1">
                    {DEPOSIT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setFilters({ ...filters, maxDeposit: preset })}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          maxDeposit === preset
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        ≤{preset}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFilters({ ...filters, maxDeposit: 5000 })}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        maxDeposit >= 5000
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t.unlimited}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-700">{t.maxRentLabel}</span>
                    <span className="text-teal-800">≤ {maxRent}만원</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="200"
                    step="10"
                    value={maxRent}
                    onChange={(e) => setFilters({ ...filters, maxRent: Number(e.target.value) })}
                    className="w-full accent-teal-700"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 bg-slate-50 border border-slate-300 px-2 py-1.5 rounded-xl text-xs">
            <ArrowUpDown size={13} className="text-slate-500 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-bold text-slate-700 outline-none"
              aria-label="Sort listings"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Live Global Currency Switcher */}
          {setCurrency && (
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-extrabold bg-slate-900 text-amber-300 border border-slate-800 rounded-xl outline-none cursor-pointer"
              aria-label="Display currency"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Row 2: VIP Chip + Expat Chips + Hub Chips + Quick Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 flex-wrap">
            {setVipOnly && (
              <button
                type="button"
                onClick={() => setVipOnly(!vipOnly)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-black border transition flex items-center gap-1 ${
                  vipOnly
                    ? 'bg-slate-950 text-amber-300 border-amber-400 shadow'
                    : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                }`}
              >
                <Crown size={11} /> VIP 시크릿 급매
              </button>
            )}

            {EXPAT_CHIPS.map((chip) => {
              const active = activeChips.includes(chip.id)
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => toggleChip(chip.id)}
                  className={`px-2 py-1 rounded-full text-[11px] font-bold border transition flex items-center gap-1 ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {chip.label}
                  {active && <X size={10} />}
                </button>
              )
            })}

            <span className="text-slate-300 px-0.5 hidden sm:inline">|</span>

            {HUB_FILTERS.map((hub) => {
              const isActive = activeHub === hub.id
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => toggleHub(hub.id)}
                  className={`px-2 py-1 rounded-full text-[11px] font-bold border transition flex items-center gap-1 ${
                    isActive
                      ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-sm'
                      : 'bg-teal-50/70 text-teal-900 border-teal-200 hover:bg-teal-100'
                  }`}
                >
                  <MapPin size={10} />
                  {isKr ? hub.labelKr : hub.labelEn}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {compareCount > 0 && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 hover:bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm"
              >
                <Scale size={11} /> {t.compareShort} ({compareCount}/3)
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setRecentOnly(!recentOnly)
                if (!recentOnly) setWishlistOnly(false)
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1 transition ${
                recentOnly
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Clock size={11} /> {t.recent} ({recentCount})
            </button>

            <button
              type="button"
              onClick={() => {
                setWishlistOnly(!wishlistOnly)
                if (!wishlistOnly) setRecentOnly(false)
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1 transition ${
                wishlistOnly
                  ? 'bg-rose-500 text-white border-rose-500'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart size={11} className={wishlistOnly ? 'fill-white' : 'text-rose-500'} />
              {t.saved} ({wishlistCount})
            </button>

            <button
              type="button"
              onClick={onReset}
              className={`px-2 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
                activeFilterCount > 0
                  ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <RotateCcw size={11} /> {t.reset}
              {activeFilterCount > 0 && (
                <span className="bg-teal-700 text-white text-[9px] font-extrabold px-1.5 rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
