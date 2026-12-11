import React from 'react'
import { Search, Heart, RotateCcw, ArrowUpDown, Clock, Scale, X, MapPin } from 'lucide-react'

const CITIES = ['전체', '서울', '인천', '경기', '부산', '대구', '대전', '광주', '제주']

const TRANS_TYPES = [
  { value: '전체', labelKr: '거래유형 전체', labelEn: 'All Deals' },
  { value: '월세', labelKr: '월세 (Wolse)', labelEn: 'Wolse' },
  { value: '전세', labelKr: '전세 (Jeonse)', labelEn: 'Jeonse' },
  { value: '단기임대', labelKr: '단기임대 (Short)', labelEn: 'Short-Term' }
]

const ROOM_TYPES = [
  { value: '전체', labelKr: '방 구조 전체', labelEn: 'All Rooms' },
  { value: '원룸', labelKr: '원룸 (One-Room)', labelEn: 'One-Room' },
  { value: '투룸', labelKr: '투룸 (Two-Room)', labelEn: 'Two-Room' },
  { value: '오피스텔', labelKr: '오피스텔 (Officetel)', labelEn: 'Officetel' },
  { value: '아파트', labelKr: '아파트 (Apartment)', labelEn: 'Apartment' }
]

export const HUB_FILTERS = [
  { id: 'Hongdae', labelKr: '홍대', labelEn: 'Hongdae', keywords: ['홍대', '연남', 'hongdae', 'yeonnam'] },
  { id: 'Itaewon', labelKr: '이태원', labelEn: 'Itaewon', keywords: ['이태원', 'itaewon'] },
  { id: 'Gangnam', labelKr: '강남', labelEn: 'Gangnam', keywords: ['강남', '역삼', 'gangnam'] },
  { id: 'Seongsu', labelKr: '성수', labelEn: 'Seongsu', keywords: ['성수', 'seongsu', 'sungsu'] },
  { id: 'Songdo', labelKr: '송도', labelEn: 'Songdo', keywords: ['송도', 'songdo', 'sendoo'] },
  { id: 'KNU', labelKr: '경북대', labelEn: 'KNU', keywords: ['경북대', '산격', 'knu'] },
  { id: 'Keimyung', labelKr: '계명대', labelEn: 'Keimyung', keywords: ['계명대', '신당', '대명', 'keimyung'] },
  { id: 'Haeundae', labelKr: '해운대', labelEn: 'Haeundae', keywords: ['해운대', 'haeundae'] }
]

const EXPAT_CHIPS = [
  { id: 'English', label: 'English Agent' },
  { id: 'ARC', label: 'ARC Registration' },
  { id: 'No Guarantor', label: 'No Guarantor' },
  { id: 'Short-Term', label: 'Short-Term' },
  { id: 'Full Option', label: 'Full Option' }
]

const SORT_OPTIONS = ['newest', 'totalCostAsc', 'rentAsc', 'depositAsc', 'areaDesc']
const SORT_LABELS_KR = {
  newest: '추천순',
  totalCostAsc: '월 총 주거비순',
  rentAsc: '월세 낮은순',
  depositAsc: '보증금 낮은순',
  areaDesc: '면적 넓은순'
}
const SORT_LABELS_EN = {
  newest: 'Recommended',
  totalCostAsc: 'Total Monthly Cost',
  rentAsc: 'Lowest Rent',
  depositAsc: 'Lowest Deposit',
  areaDesc: 'Largest Area'
}

export default function FilterBar({
  filters = {},
  setFilters,
  wishlistOnly,
  setWishlistOnly,
  wishlistCount = 0,
  recentOnly,
  setRecentOnly,
  recentCount = 0,
  compareCount = 0,
  onOpenCompare,
  sortBy = 'newest',
  setSortBy,
  onReset,
  lang = 'KR'
}) {
  const activeChips = Array.isArray(filters.expatTags) ? filters.expatTags : []
  const activeHub = filters.hub || ''
  const isEn = lang !== 'KR'

  const toggleChip = (id) => {
    const exists = activeChips.includes(id)
    const next = exists ? activeChips.filter((t) => t !== id) : [...activeChips, id]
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

  return (
    <div className="bg-white border-b border-slate-200 px-3 lg:px-4 py-2 z-30 shadow-sm shrink-0">
      <div className="space-y-1.5">
        {/* Row 1: Search, City, Deal Type, Room Type, Price & Sort */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative flex-1 min-w-[160px] max-w-xs">
            <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={filters.keyword || ''}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder={isEn ? 'Subway, university, area...' : '역세권·대학교·동네 검색'}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none"
            />
          </div>

          <select
            value={filters.city || '전체'}
            onChange={(e) => setFilters({ ...filters, city: e.target.value, hub: '' })}
            className="px-2 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
            aria-label="City filter"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === '전체' ? (isEn ? 'All Cities' : '전국 도시') : c}
              </option>
            ))}
          </select>

          <select
            value={filters.transType || '전체'}
            onChange={(e) => setFilters({ ...filters, transType: e.target.value })}
            className="px-2 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
            aria-label="Deal type filter"
          >
            {TRANS_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {isEn ? t.labelEn : t.labelKr}
              </option>
            ))}
          </select>

          <select
            value={filters.roomType || '전체'}
            onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
            className="px-2 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
            aria-label="Room type filter"
          >
            {ROOM_TYPES.map((r) => (
              <option key={r.value} value={r.value}>
                {isEn ? r.labelEn : r.labelKr}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 px-2 py-1 rounded-lg text-xs">
            <span className="text-slate-600 font-semibold whitespace-nowrap">
              ≤ {filters.maxRent ?? 200}만
            </span>
            <input
              type="range"
              min="30"
              max="200"
              step="10"
              value={filters.maxRent ?? 200}
              onChange={(e) => setFilters({ ...filters, maxRent: Number(e.target.value) })}
              className="w-16 sm:w-20 accent-teal-700"
              aria-label="Max monthly rent"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-50 border border-slate-300 px-2 py-1.5 rounded-lg text-xs">
            <ArrowUpDown size={13} className="text-slate-500 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-bold text-slate-700 outline-none"
              aria-label="Sort listings"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {isEn ? SORT_LABELS_EN[opt] : SORT_LABELS_KR[opt]}
                </option>
              ))}
            </select>
          </div>
          {/* // [CLINE-TODO: Add advanced price/deposit range popover] */}
        </div>

        {/* Row 2: Expat Chips + Hotspot Chips + Compare / Recent / Wishlist */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 flex-wrap">
            {EXPAT_CHIPS.map((chip) => {
              const active = activeChips.includes(chip.id)
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => toggleChip(chip.id)}
                  className={`px-2 py-1 rounded-full text-[11px] font-bold border transition flex items-center gap-1 ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700'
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
                      ? 'bg-slate-900 text-amber-300 border-slate-900'
                      : 'bg-teal-50/70 text-teal-900 border-teal-200 hover:bg-teal-100'
                  }`}
                >
                  <MapPin size={10} />
                  {isEn ? hub.labelEn : hub.labelKr}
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
                <Scale size={11} /> {isEn ? `Compare (${compareCount}/3)` : `비교 (${compareCount}/3)`}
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
              <Clock size={11} /> {isEn ? `Recent (${recentCount})` : `최근 (${recentCount})`}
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
              {isEn ? `Saved (${wishlistCount})` : `찜 (${wishlistCount})`}
            </button>

            <button
              type="button"
              onClick={onReset}
              className="px-2 py-1 rounded-full text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <RotateCcw size={11} /> {isEn ? 'Reset' : '초기화'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
