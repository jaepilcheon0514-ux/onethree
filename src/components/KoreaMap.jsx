import React, { useState } from 'react'
import { MapPin, Compass } from 'lucide-react'

const REGIONS = [
  { id: 'all', name: '전국 전체', en: 'All' },
  { id: 'capital', name: '서울·수도권', en: 'Seoul' },
  { id: 'chungcheong', name: '대전·충청', en: 'Daejeon' },
  { id: 'gyeongbuk', name: '대구·경북', en: 'Daegu' },
  { id: 'gyeongnam', name: '부산·경남', en: 'Busan' },
  { id: 'jeolla', name: '광주·호남', en: 'Gwangju' },
  { id: 'jeju', name: '제주도', en: 'Jeju' }
]

export default function KoreaMap({ listings = [], selectedRegion, onSelectRegion, onSelectListing, lang = 'KR' }) {
  const [activePin, setActivePin] = useState(null)

  const getCoords = (l) => {
    if (l.location_coords?.lat && l.location_coords?.lng) {
      const x = ((l.location_coords.lng - 126.0) / (129.8 - 126.0)) * 80 + 10
      const y = (1 - (l.location_coords.lat - 33.2) / (38.5 - 33.2)) * 80 + 10
      return { x: Math.max(12, Math.min(88, x)), y: Math.max(12, Math.min(88, y)) }
    }
    const c = l.city || ''
    if (c.includes('서울') || c.includes('인천') || c.includes('경기')) return { x: 30 + Math.random() * 4, y: 24 + Math.random() * 4 }
    if (c.includes('부산')) return { x: 76 + Math.random() * 3, y: 73 + Math.random() * 3 }
    if (c.includes('대구')) return { x: 68 + Math.random() * 3, y: 52 + Math.random() * 3 }
    if (c.includes('대전')) return { x: 44 + Math.random() * 3, y: 46 + Math.random() * 3 }
    if (c.includes('광주')) return { x: 34 + Math.random() * 3, y: 68 + Math.random() * 3 }
    if (c.includes('제주')) return { x: 28 + Math.random() * 3, y: 90 + Math.random() * 3 }
    return { x: 50, y: 50 }
  }

  return (
    <div className="bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-800 flex flex-col h-full min-h-[480px] relative">
      <div className="p-3 bg-slate-950/80 backdrop-blur border-b border-slate-800 flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
          <Compass size={18} />
          <span>{lang === 'EN' ? 'Korea Map' : '대한민국 매물 지도'}</span>
          <span className="text-xs bg-teal-950 text-teal-300 px-2 py-0.5 rounded-full border border-teal-800">{listings.length}개</span>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto">
          {REGIONS.map(r => (
            <button key={r.id} onClick={() => onSelectRegion(r.id)} className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition border ${selectedRegion === r.id ? 'bg-teal-600 text-white border-teal-400' : 'bg-slate-800 text-slate-300 border-slate-700'}`}>
              {lang === 'EN' ? r.en : r.name}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 bg-gradient-to-b from-slate-950 to-slate-900 overflow-hidden flex items-center justify-center p-4">
        <svg viewBox="0 0 100 100" className="w-full h-full max-h-[500px] object-contain">
          <g className="fill-slate-800/60 stroke-teal-500/30 stroke-[0.8]">
            <path d="M 24 15 Q 38 12 45 22 Q 40 32 30 35 Q 22 30 24 15 Z" onClick={() => onSelectRegion('capital')} />
            <path d="M 45 14 Q 72 16 68 32 Q 52 35 45 22 Z" onClick={() => onSelectRegion('capital')} />
            <path d="M 30 35 Q 52 35 55 52 Q 35 55 28 45 Z" onClick={() => onSelectRegion('chungcheong')} />
            <path d="M 55 35 Q 75 35 80 58 Q 62 62 55 52 Z" onClick={() => onSelectRegion('gyeongbuk')} />
            <path d="M 55 58 Q 82 58 78 80 Q 55 82 50 68 Z" onClick={() => onSelectRegion('gyeongnam')} />
            <path d="M 28 45 Q 50 52 50 68 Q 28 82 22 62 Z" onClick={() => onSelectRegion('jeolla')} />
            <path d="M 22 88 Q 36 86 35 94 Q 22 96 22 88 Z" onClick={() => onSelectRegion('jeju')} />
          </g>
        </svg>

        {listings.map((l, idx) => {
          const { x, y } = getCoords(l)
          const isHovered = activePin === l.id
          return (
            <div key={l.id || idx} style={{ left: `${x}%`, top: `${y}%` }} onMouseEnter={() => setActivePin(l.id)} onMouseLeave={() => setActivePin(null)} onClick={() => onSelectListing(l)} className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group">
              <div className="absolute -inset-1 rounded-full bg-teal-400/30 animate-ping group-hover:bg-amber-400/50" />
              <div className={`relative px-2 py-0.5 rounded-lg font-extrabold text-[11px] shadow flex items-center gap-1 border ${l.isUserCreated ? 'bg-amber-500 text-white border-amber-300' : 'bg-teal-800 text-white border-teal-400'}`}>
                <MapPin size={11} className="text-teal-200 shrink-0" />
                <span>{l.deposit}/{l.monthly_rent}만</span>
              </div>
              {isHovered && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-slate-900 text-white p-2 rounded-xl border border-teal-500/50 shadow-2xl z-30 pointer-events-none">
                  <p className="font-bold text-xs text-teal-300 truncate">{l.title}</p>
                  <p className="text-[10px] text-slate-300">{l.neighborhood}</p>
                  <p className="text-xs font-bold text-amber-400 mt-0.5">{l.deposit}만/{l.monthly_rent}만</p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="p-2 bg-slate-950/90 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-teal-600 inline-block" /> 검증 매물</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> 중개사 등록 매물</span>
        <span className="text-slate-500">핀 클릭 시 상세보기</span>
      </div>
    </div>
  )
}
