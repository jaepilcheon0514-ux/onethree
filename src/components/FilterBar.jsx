import React from 'react'
import { Search, Heart, RotateCcw, ArrowUpDown, Clock, Scale, X, MapPin } from 'lucide-react'

const CITIES = ['전체', '서울', '인천', '경기', '부산', '대구', '대전', '광주', '제주']
const TRANS_TYPES = ['전체', '월세', '전세', '단기임대']
const ROOM_TYPES = ['전체', '원룸', '투룸', '오피스텔', '아파트']

export const HUB_FILTERS = [
  { id: '홍대·연남', label: '홍대·연남', keywords: ['홍대', '연남'] },
  { id: '이태원', label: '이태원', keywords: ['이태원'] },
  { id: '강남', label: '강남', keywords: ['강남', '역삼'] },
  { id: '성수', label: '성수', keywords: ['성수'] },
  { id: '송도', label: '송도', keywords: ['송도'] },
  { id: '경북대', label: '경북대', keywords: ['경북대', '산격동'] },
  { id: '계명대', label: '계명대', keywords: ['계명대', '신당동', '대명동'] },
  { id: '해운대', label: '해운대', keywords: ['해운대'] }
]

const EXPAT_CHIPS = [
  { id: 'English', label: 'English Agent' },
  { id: 'ARC', label: 'ARC 전입신고' },
  { id: 'Full Option', label: '풀옵션' },
  { id: 'Short-Term', label: '단기임대' }
]

const SORT_OPTIONS = ['newest', 'totalCostAsc', 'rentAsc', 'depositAsc', 'areaDesc']
const SORT_LABELS_KR = {
  newest: '추천순',
  totalCostAsc: '월 총 주거비 낮은순 (월세+관리비)',
  rentAsc: '월세 낮은순',
  depositAsc: '보증금 낮은순',
  areaDesc: '면적 넓은순'
}
const SORT_LABELS_EN = {
  newest: 'Recommended',
  totalCostAsc: 'Lowest Total (Rent+Fee)',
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
    <div className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 sticky top-0 z-30 shadow-sm">
      <div className="space-y-2.5">
        {/* 검색 + 기본 필터 + 정렬 */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[160px]">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={filters.keyword || ''}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder={
                lang === 'EN'
                  ? 'Subway, district, university...'
                  : '역세권, 동네, 대학교 검색 (예: 홍대, 경북대)'
              }
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none"
            />
          </div>

          <select
            value={filters.city || '전체'}
            onChange={(e) => setFilters({ ...filters, city: e.target.value, hub: '' })}
            className="px-2.5 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === '전체' ? (lang === 'EN' ? 'All Cities' : '전국 도시') : c}
              </option>
            ))}
          </select>

          <select
            value={filters.transType || '전체'}
            onChange={(e) => setFilters({ ...filters, transType: e.target.value })}
            className="px-2.5 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
          >
            {TRANS_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === '전체' ? (lang === 'EN' ? 'All Types' : '거래유형 전체') : t}
              </option>
            ))}
          </select>

          <select
            value={filters.roomType || '전체'}
            onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
            className="px-2.5 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
          >
            {ROOM_TYPES.map((r) => (
              <option key={r} value={r}>
                {r === '전체' ? (lang === 'EN' ? 'All Rooms' : '방 구조 전체') : r}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 px-2.5 py-1.5 rounded-lg text-xs">
            <span className="text-slate-500 font-semibold whitespace-nowrap">
              월세 ≤ {filters.maxRent ?? 200}만
            </span>
            <input
              type="range"
              min="30"
              max="200"
              step="10"
              value={filters.maxRent ?? 200}
              onChange={(e) => setFilters({ ...filters, maxRent: Number(e.target.value) })}
              className="w-20 accent-teal-700"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-50 border border-slate-300 px-2 py-1.5 rounded-lg text-xs max-w-full">
            <ArrowUpDown size={13} className="text-slate-500 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-bold text-slate-700 outline-none truncate"
              aria-label="매물 정렬 기준"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {lang === 'EN' ? SORT_LABELS_EN[opt] : SORT_LABELS_KR[opt]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 주요 대학·지하철 허브 원클릭 빠른 필터 */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
          <span className="text-[11px] font-extrabold text-teal-800 flex items-center gap-1 mr-0.5">
            <MapPin size={12} className="text-teal-600" />
            {lang === 'EN' ? 'Hot Hubs:' : '주요 거점:'}
          </span>
          {HUB_FILTERS.map((hub) => {
            const isActive = activeHub === hub.id
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => toggleHub(hub.id)}
                className={`px-2.5 py-1 min-h-[30px] rounded-full text-[11px] font-bold border transition flex items-center gap-1 ${
                  isActive
                    ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-sm'
                    : 'bg-teal-50/60 text-teal-900 border-teal-200 hover:bg-teal-100'
                }`}
              >
                #{hub.label}
                {isActive && <X size={10} />}
              </button>
            )
          })}
        </div>

        {/* 외국인 조건 칩 & 찜/최근/비교 액션 */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {EXPAT_CHIPS.map((chip) => {
              const active = activeChips.includes(chip.id)
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => toggleChip(chip.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition flex items-center gap-1 ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {chip.label}
                  {active && <X size={10} className="text-white" />}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {compareCount > 0 && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 hover:bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm"
              >
                <Scale size={12} /> 방 비교 ({compareCount}/3)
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
              <Clock size={12} /> 최근 ({recentCount})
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
              <Heart size={12} className={wishlistOnly ? 'fill-white' : 'text-rose-500'} /> 찜 ({wishlistCount})
            </button>

            <button
              type="button"
              onClick={onReset}
              className="px-2 py-1 rounded-full text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <RotateCcw size={12} /> 초기화
            </button>

            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={() => setFilters({ ...filters, expatTags: [] })}
                className="px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-300 hover:bg-slate-200 flex items-center gap-1"
              >
                <X size={10} /> 태그 해제
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
