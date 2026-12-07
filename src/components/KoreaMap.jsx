import React from 'react'
import { MapPin, Navigation } from 'lucide-react'

const REGIONS = [
  { id: 'all', label: '전국 전체' },
  { id: 'capital', label: '서울·수도권' },
  { id: 'chungcheong', label: '대전·충청' },
  { id: 'gyeongbuk', label: '대구·경북' },
  { id: 'gyeongnam', label: '부산·경남' },
  { id: 'jeolla', label: '광주·호남' },
  { id: 'jeju', label: '제주' }
]

const CITY_XY = {
  '서울': { x: 145, y: 118 },
  '인천': { x: 112, y: 124 },
  '경기': { x: 162, y: 145 },
  '대전': { x: 165, y: 215 },
  '세종': { x: 155, y: 202 },
  '대구': { x: 242, y: 252 },
  '부산': { x: 268, y: 298 },
  '울산': { x: 280, y: 274 },
  '광주': { x: 126, y: 295 },
  '제주': { x: 118, y: 382 }
}

function getPinCoords(item, index) {
  const cityKey = Object.keys(CITY_XY).find((k) => (item.city || '').includes(k)) || '서울'
  const base = CITY_XY[cityKey]
  const offsetX = ((index % 5) - 2) * 11
  const offsetY = (Math.floor(index / 5) % 4 - 1.5) * 10
  return { x: base.x + offsetX, y: base.y + offsetY }
}

export default function KoreaMap({
  listings = [],
  selectedRegion,
  onSelectRegion,
  onSelectListing,
  highlightedId,
  lang
}) {
  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-slate-700 h-full flex flex-col overflow-hidden shadow-inner">
      <div className="p-3 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5">
          {REGIONS.map((reg) => (
            <button
              key={reg.id}
              onClick={() => onSelectRegion(reg.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                selectedRegion === reg.id
                  ? 'bg-teal-500 text-white shadow'
                  : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-400 hidden sm:flex items-center gap-1 shrink-0">
          <Navigation size={12} className="text-teal-400" /> 핀 클릭 시 상세보기
        </span>
      </div>

      <div className="relative flex-1 flex items-center justify-center bg-gradient-to-b from-slate-900 via-slate-800 to-teal-950/60 p-3 overflow-hidden">
        <svg viewBox="0 0 380 420" className="w-full h-full max-h-[540px] select-none">
          {/* 대한민국 본토 실루엣 */}
          <path
            d="M115,65 L175,45 L235,58 L255,115 L275,180 L292,265 L272,312 L220,322 L175,335 L112,332 L96,275 L108,215 L92,165 L102,115 Z"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* 제주도 실루엣 */}
          <ellipse cx="118" cy="382" rx="28" ry="12" fill="#1e293b" stroke="#334155" strokeWidth="2" />

          {/* 주요 권역 기준 라벨 */}
          {Object.entries(CITY_XY).map(([name, pos]) => (
            <text
              key={name}
              x={pos.x}
              y={pos.y + 18}
              textAnchor="middle"
              fill="#64748b"
              fontSize="9"
              fontWeight="bold"
            >
              {name}
            </text>
          ))}

          {/* 매물 가격 핀 */}
          {listings.map((item, idx) => {
            const { x, y } = getPinCoords(item, idx)
            const isHighlighted = highlightedId === item.id
            const label = `${item.deposit}/${item.monthly_rent}`
            return (
              <g
                key={item.id}
                transform={`translate(${x}, ${y})`}
                onClick={() => onSelectListing && onSelectListing(item)}
                className="cursor-pointer transition-transform"
              >
                {isHighlighted && (
                  <circle cx="0" cy="-6" r="22" fill="#f43f5e" opacity="0.3" />
                )}
                <rect
                  x={isHighlighted ? -27 : -23}
                  y={isHighlighted ? -18 : -15}
                  width={isHighlighted ? 54 : 46}
                  height={isHighlighted ? 20 : 17}
                  rx="8"
                  fill={isHighlighted ? '#f43f5e' : item.status === 'contracted' ? '#475569' : '#0f766e'}
                  stroke="#ffffff"
                  strokeWidth={isHighlighted ? '2' : '1.2'}
                />
                <text
                  x="0"
                  y={isHighlighted ? -5 : -4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={isHighlighted ? '9.5' : '8.5'}
                  fontWeight="bold"
                >
                  {label}
                </text>
              </g>
            )
          })}
        </svg>

        <div className="absolute bottom-3 left-3 bg-slate-900/85 border border-slate-700 px-3 py-1.5 rounded-lg text-[11px] text-slate-300 flex items-center gap-2">
          <MapPin size={13} className="text-teal-400" />
          <span>{lang === 'EN' ? `Showing ${listings.length} verified pins` : `지도 표시 매물 ${listings.length}건`}</span>
        </div>
      </div>
    </div>
  )
}