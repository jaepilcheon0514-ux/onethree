import React, { useState } from 'react'
import { Search, Heart, RotateCcw, ArrowUpDown, Clock, Scale, X } from 'lucide-react'

const CITIES = ['전체', '서울', '인천', '경기', '부산', '대구', '대전', '광주', '제주']
const TRANS_TYPES = ['전체', '월세', '전세', '단기임대']
const ROOM_TYPES = ['전체', '원룸', '투룸', '오피스텔', '아파트']
const EXPAT_CHIPS = [
  { id: 'English', label: 'English Agent' },
  { id: 'ARC', label: 'ARC 전입신고' },
  { id: 'Full Option', label: '풀옵션' },
  { id: 'Short-Term', label: '단기임대' }
]

const SORT_OPTIONS = ['newest', 'rentAsc', 'depositAsc', 'areaDesc']
const SORT_LABELS_KR = { newest: '추천순', rentAsc: '월세 낮은순', depositAsc: '보증금 낮은순', areaDesc: '면적 넓은순' }
const SORT_LABELS_EN = { newest: 'Recommended', rentAsc: 'Lowest Rent', depositAsc: 'Lowest Deposit', areaDesc: 'Largest Area' }

export default function FilterBar({
  filters,
  setFilters,
  wishlistOnly,
  setWishlistOnly,
  wishlistCount,
  recentOnly,
  setRecentOnly,
  recentCount,
  compareCount,
  onOpenCompare,
  sortBy,
  setSortBy,
  onReset,
  lang
}) {
  const [activeChips, setActiveChips] = useState([])

  const toggleChip = (id) => {
    const exists = activeChips.includes(id)
    const next = exists ? activeChips.filter((t) => t !== id) : [...activeChips, id]
    setActiveChips(next)
    setFilters({ ...filters, expatTags: next })
  }

  const removeChip = (id) => {
    const next = activeChips.filter((t) => t !== id)
    setActiveChips(next)
    setFilters({ ...filters, expatTags: next })
  }

  return (
    <div className="bg-white border-b border-slate-200 px-3 lg:px-6 py-2.5 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder={lang === 'EN' ? 'Subway, district, university...' : '역세권, 동네, 대학교 검색 (예: 홍대, 경북대)'}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none"
            />
          </div>

          <select
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>{c === '전체' ? '전국 도시' : c}</option>
            ))}
          </select>

          <select
            value={filters.transType}
            onChange={(e) => setFilters({ ...filters, transType: e.target.value })}
            className="px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
          >
            {TRANS_TYPES.map((t) => (
              <option key={t} value={t}>{t === '전체' ? '거래유형 전체' : t}</option>
            ))}
          </select>

          <select
            value={filters.roomType}
            onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
            className="px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
          >
            {ROOM_TYPES.map((r) => (
              <option key={r} value={r}>{r === '전체' ? '방 구조 전체' : r}</option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 px-2.5 py-1 rounded-lg text-xs">
            <span className="text-slate-500 font-semibold whitespace-nowrap">월세 ≤ {filters.maxRent}만</span>
            <input
              type="range"
              min="30"
              max="200"
              step="10"
              value={filters.maxRent}
              onChange={(e) => setFilters({ ...filters, maxRent: Number(e.target.value) })}
              className="w-20 accent-teal-700"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-50 border border-slate-300 px-2 py-1.5 rounded-lg text-xs">
            <ArrowUpDown size={13} className="text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-bold text-slate-700 outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {lang === 'EN' ? SORT_LABELS_EN[opt] : SORT_LABELS_KR[opt]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5">
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {EXPAT_CHIPS.map((chip) => {
              const active = activeChips.includes(chip.id)
              return (
                <button
                  key={chip.id}
                  onClick={() => toggleChip(chip.id)}
                  className={`px-2 py-1 rounded-full text-[10px] font-bold border transition flex items-center gap-1 ${
                    active ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {chip.label}
                  {active && <X size={9} className="text-white" />}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {compareCount > 0 && (
              <button
                onClick={onOpenCompare}
                className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-400 hover:bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm"
              >
                <Scale size={11} /> 방 비교하기 ({compareCount}/3)
              </button>
            )}

            <button
              onClick={() => { setRecentOnly(!recentOnly); if (!recentOnly) setWishlistOnly(false) }}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 transition ${
                recentOnly ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Clock size={11} /> 최근 본 방 ({recentCount})
            </button>

            <button
              onClick={() => { setWishlistOnly(!wishlistOnly); if (!wishlistOnly) setRecentOnly(false) }}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 transition ${
                wishlistOnly ? 'bg-rose-500 text-white border-rose-500' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart size={11} className={wishlistOnly ? 'fill-white' : 'text-rose-500'} /> 찜한 방 ({wishlistCount})
            </button>

            <button
              onClick={onReset}
              className="px-2 py-1 rounded-full text-[10px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <RotateCcw size={11} /> 초기화
            </button>

            {activeChips.length > 0 && (
              <button
                onClick={() => setActiveChips([])}
                className="px-2 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-300 hover:bg-slate-200 flex items-center gap-1"
              >
                <X size={9} /> 선택 제거
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}