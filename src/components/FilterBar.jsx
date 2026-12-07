import React from 'react'
import { Search, Heart, RotateCcw, SlidersHorizontal } from 'lucide-react'

const CITIES = ['전체', '서울', '인천', '경기', '부산', '대구', '대전', '광주', '제주']
const TRANS_TYPES = ['전체', '월세', '전세', '단기임대']
const ROOM_TYPES = ['전체', '원룸', '투룸', '오피스텔', '아파트']
const EXPAT_CHIPS = [
  { id: 'English', label: '🌐 English' },
  { id: 'ARC', label: '📑 ARC' },
  { id: 'Full Option', label: '🛋️ Full Option' },
  { id: 'Short-Term', label: '⏱️ Short-Term' }
]

export default function FilterBar({ filters, setFilters, wishlistOnly, setWishlistOnly, wishlistCount = 0, onReset, lang = 'KR' }) {
  const toggleChip = (id) => {
    const cur = filters.expatTags || []
    setFilters({ ...filters, expatTags: cur.includes(id) ? cur.filter(c => c !== id) : [...cur, id] })
  }

  return (
    <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30 p-3 space-y-2">
      {/* 1st row: City + Keyword Search + Wishlist */}
      <div className="flex flex-wrap items-center gap-2">
        <select value={filters.city || '전체'} onChange={e => setFilters({ ...filters, city: e.target.value })} className="px-2.5 py-1.5 text-xs font-bold bg-slate-100 text-slate-800 rounded-lg border border-slate-200 outline-none">
          {CITIES.map(c => <option key={c} value={c}>{c === '전체' ? '🇰🇷 전국 전체' : c}</option>)}
        </select>
        <div className="relative flex-1 min-w-[140px]">
          <Search size={14} className="absolute left-2.5 top-2 text-slate-400" />
          <input type="text" value={filters.keyword || ''} onChange={e => setFilters({ ...filters, keyword: e.target.value })} placeholder={lang === 'EN' ? 'Search station, area...' : '역세권, 동, 키워드...'} className="w-full pl-8 pr-2 py-1 text-xs bg-slate-50 border rounded-lg focus:ring-1 focus:ring-teal-600 outline-none" />
        </div>
        <button onClick={() => setWishlistOnly(!wishlistOnly)} className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border transition ${wishlistOnly ? 'bg-rose-500 text-white border-rose-500' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
          <Heart size={13} className={wishlistOnly ? 'fill-white' : 'fill-rose-500'} />
          <span>{lang === 'EN' ? 'Saved' : '찜한 방'}</span>
          <span className="bg-white/30 text-[10px] px-1 rounded-full">{wishlistCount}</span>
        </button>
        <button onClick={onReset} title="초기화" className="p-1 bg-slate-100 text-slate-600 rounded border hover:bg-slate-200"><RotateCcw size={14} /></button>
      </div>

      {/* 2nd row: Transaction + Room Type + Max Rent Slider */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <span className="text-[10px] font-bold text-slate-500">거래:</span>
          {TRANS_TYPES.map(t => (
            <button key={t} onClick={() => setFilters({ ...filters, transType: t })} className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${(filters.transType || '전체') === t ? 'bg-teal-700 text-white' : 'text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <span className="text-[10px] font-bold text-slate-500">구조:</span>
          {ROOM_TYPES.map(r => (
            <button key={r} onClick={() => setFilters({ ...filters, roomType: r })} className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${(filters.roomType || '전체') === r ? 'bg-teal-700 text-white' : 'text-slate-600'}`}>{r}</button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
          <SlidersHorizontal size={12} className="text-teal-700" />
          <span className="text-[10px] font-bold text-slate-600">최대월세:</span>
          <input type="range" min="20" max="200" step="10" value={filters.maxRent || 200} onChange={e => setFilters({ ...filters, maxRent: Number(e.target.value) })} className="w-16 accent-teal-700 cursor-pointer" />
          <span className="font-extrabold text-teal-800 text-[11px]">{filters.maxRent || 200}만</span>
        </div>
      </div>

      {/* 3rd row: Expat Chips */}
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-[10px] font-bold text-slate-500 mr-1">Expat:</span>
        {EXPAT_CHIPS.map(c => {
          const isSel = (filters.expatTags || []).includes(c.id)
          return (
            <button key={c.id} onClick={() => toggleChip(c.id)} className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition ${isSel ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-slate-600 border-slate-200'}`}>{c.label}</button>
          )
        })}
      </div>
    </div>
  )
}
