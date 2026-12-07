import React, { useState } from 'react'
import { Compass, MapPin } from 'lucide-react'

const REGIONS = [
  { id: 'all', name: '전국 전체', en: 'All Korea' },
  { id: 'capital', name: '서울·수도권', en: 'Seoul/Metro' },
  { id: 'chungcheong', name: '대전·충청', en: 'Daejeon' },
  { id: 'gyeongbuk', name: '대구·경북', en: 'Daegu' },
  { id: 'gyeongnam', name: '부산·경남', en: 'Busan' },
  { id: 'jeolla', name: '광주·호남', en: 'Gwangju' },
  { id: 'jeju', name: '제주도', en: 'Jeju' }
]

const REGION_SHAPES = [
  { id: 'capital', label: '서울·수도권', lx: 34, ly: 23, d: 'M 25 13 L 43 13 L 47 26 L 36 31 L 24 27 L 22 19 Z' },
  { id: 'gangwon', label: '강원', lx: 58, ly: 20, d: 'M 43 13 L 64 11 L 72 28 L 53 31 L 47 26 Z' },
  { id: 'chungcheong', label: '대전·충청', lx: 37, ly: 41, d: 'M 24 27 L 36 31 L 53 31 L 51 47 L 33 49 L 25 41 Z' },
  { id: 'gyeongbuk', label: '대구·경북', lx: 63, ly: 44, d: 'M 53 31 L 72 28 L 76 52 L 54 54 L 51 47 Z' },
  { id: 'jeolla', label: '광주·호남', lx: 33, ly: 63, d: 'M 25 49 L 47 49 L 48 73 L 26 76 L 21 62 Z' },
  { id: 'gyeongnam', label: '부산·경남', lx: 61, ly: 65, d: 'M 47 54 L 76 52 L 73 74 L 48 73 Z' },
  { id: 'jeju', label: '제주', lx: 29, ly: 90, d: 'M 21 87 Q 30 84 37 88 Q 36 94 25 94 Q 19 92 21 87 Z' }
]

const CITY_FALLBACK_XY = {
  '서울': { x: 34, y: 21 },
  '인천': { x: 25, y: 23 },
  '경기': { x: 37, y: 28 },
  '대전': { x: 40, y: 43 },
  '대구': { x: 63, y: 49 },
  '광주': { x: 32, y: 65 },
  '부산': { x: 70, y: 67 },
  '제주': { x: 29, y: 90 }
}

const PIN_OFFSETS = [
  { dx: 0, dy: 0 },
  { dx: 7, dy: -4.5 },
  { dx: -7, dy: 4.5 },
  { dx: 7, dy: 4.5 },
  { dx: -7, dy: -4.5 }
]

export default function KoreaMap({ listings = [], selectedRegion = 'all', onSelectRegion, onSelectListing, lang = 'KR' }) {
  const [hoveredId, setHoveredId] = useState(null)

  const getPinPosition = (item, idx) => {
    let base = null
    if (item.location_coords?.lat && item.location_coords?.lng) {
      const x = ((item.location_coords.lng - 125.7) / (129.7 - 125.7)) * 66 + 18
      const y = (1 - (item.location_coords.lat - 33.1) / (38.3 - 33.1)) * 78 + 11
      base = { x: Math.max(16, Math.min(82, x)), y: Math.max(13, Math.min(91, y)) }
    } else {
      const key = Object.keys(CITY_FALLBACK_XY).find((k) => (item.city || '').includes(k))
      base = key ? { ...CITY_FALLBACK_XY[key] } : { x: 45, y: 45 }
    }
    const offset = PIN_OFFSETS[idx % PIN_OFFSETS.length]
    return {
      x: Math.max(14, Math.min(84, base.x + offset.dx * 0.75)),
      y: Math.max(12, Math.min(92, base.y + offset.dy * 0.75))
    }
  }

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl h-full flex flex-col overflow-hidden text-white">
      {/* 상단 권역 필터 헤더 */}
      <div className="p-3 bg-slate-950/80 border-b border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-teal-400 font-extrabold text-sm">
            <Compass size={17} />
            <span>{lang === 'EN' ? 'South Korea Interactive Map' : '대한민국 매물 지도'}</span>
            <span className="text-xs bg-teal-900/90 text-teal-200 px-2 py-0.5 rounded-full border border-teal-700">
              {listings.length}개
            </span>
          </div>
          <span className="text-[11px] text-slate-400">핀 클릭 시 상세보기</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelectRegion(r.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition border ${
                selectedRegion === r.id
                  ? 'bg-teal-600 text-white border-teal-400 shadow'
                  : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {lang === 'EN' ? r.en : r.name}
            </button>
          ))}
        </div>
      </div>

      {/* 중앙 대한민국 지도 & 매물 가격 핀 */}
      <div className="relative flex-1 bg-[radial-gradient(circle_at_center,#132a33_0%,#090f16_100%)] flex items-center justify-center p-2 overflow-hidden">
        <svg viewBox="0 0 100 100" className="w-full h-full max-h-[540px] select-none">
          {REGION_SHAPES.map((reg) => {
            const active = selectedRegion === reg.id
            const clickable = reg.id !== 'gangwon'
            return (
              <g
                key={reg.id}
                onClick={() => clickable && onSelectRegion(active ? 'all' : reg.id)}
                className={clickable ? 'cursor-pointer transition-opacity hover:opacity-95' : ''}
              >
                <path
                  d={reg.d}
                  fill={active ? '#0d9488' : '#13383b'}
                  stroke={active ? '#5eead4' : '#2dd4bf'}
                  strokeWidth={active ? '0.9' : '0.45'}
                  strokeLinejoin="round"
                />
                <text
                  x={reg.lx}
                  y={reg.ly}
                  textAnchor="middle"
                  fill={active ? '#ffffff' : '#99f6e4'}
                  fontSize="2.5"
                  fontWeight="700"
                  opacity="0.75"
                  pointerEvents="none"
                >
                  {reg.label}
                </text>
              </g>
            )
          })}
        </svg>

        {/* 매물 가격 핀 */}
        {listings.map((item, idx) => {
          const pos = getPinPosition(item, idx)
          const isHover = hoveredId === item.id
          return (
            <div
              key={item.id || idx}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectListing(item)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${isHover ? 'z-30 scale-110' : 'z-20'}`}
            >
              <div
                className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold shadow-lg flex items-center gap-1 border whitespace-nowrap ${
                  item.isUserCreated
                    ? 'bg-amber-500 text-slate-950 border-amber-200'
                    : 'bg-teal-800/95 text-white border-teal-400 hover:bg-teal-600'
                }`}
              >
                <MapPin size={10} />
                <span>{item.deposit}/{item.monthly_rent}만</span>
              </div>

              {isHover && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-44 bg-slate-950/95 text-white p-2.5 rounded-xl border border-teal-500 shadow-2xl pointer-events-none">
                  <p className="font-bold text-xs text-teal-300 truncate">{item.title}</p>
                  <p className="text-[11px] text-slate-300 truncate mt-0.5">{item.neighborhood || item.city}</p>
                  <p className="text-xs font-extrabold text-amber-400 mt-1">{item.deposit} / {item.monthly_rent}만원</p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 하단 범례 */}
      <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block" /> 검증 매물</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> 중개사 신규 등록</span>
        </div>
        <span>권역 클릭 시 목록 자동 필터</span>
      </div>
    </div>
  )
}