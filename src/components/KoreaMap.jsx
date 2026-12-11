import React, { useMemo, useState } from 'react'
import { MapPin, Navigation, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { getT } from '../lib/i18n'

const REGION_VIEWBOX = {
  all: '0 0 380 420',
  capital: '70 60 155 135',
  chungcheong: '95 145 150 130',
  gyeongbuk: '175 185 150 130',
  gyeongnam: '195 225 155 130',
  jeolla: '65 215 150 140',
  jeju: '55 320 135 100'
}

const REGION_BUBBLES = [
  { id: 'capital', cities: ['서울', '인천', '경기'], x: 145, y: 92 },
  { id: 'chungcheong', cities: ['대전', '세종', '충남', '충북'], x: 162, y: 192 },
  { id: 'gyeongbuk', cities: ['대구', '경북'], x: 244, y: 222 },
  { id: 'gyeongnam', cities: ['부산', '울산', '경남'], x: 266, y: 274 },
  { id: 'jeolla', cities: ['광주', '전남', '전북'], x: 125, y: 274 },
  { id: 'jeju', cities: ['제주'], x: 118, y: 362 }
]

const CITY_XY = {
  '서울': { x: 145, y: 118 },
  '인천': { x: 106, y: 124 },
  '경기': { x: 162, y: 148 },
  '대전': { x: 165, y: 215 },
  '세종': { x: 152, y: 200 },
  '대구': { x: 242, y: 252 },
  '부산': { x: 268, y: 298 },
  '울산': { x: 282, y: 274 },
  '광주': { x: 126, y: 295 },
  '제주': { x: 118, y: 382 }
}

const HUB_XY = [
  { match: ['홍대', '연남'], x: 130, y: 108 },
  { match: ['이태원', '용산'], x: 146, y: 122 },
  { match: ['강남', '역삼'], x: 158, y: 134 },
  { match: ['성수'], x: 164, y: 114 },
  { match: ['송도'], x: 100, y: 132 },
  { match: ['영통', '수원', '경희'], x: 158, y: 156 },
  { match: ['해운대'], x: 280, y: 294 },
  { match: ['서면'], x: 256, y: 302 },
  { match: ['경북대', '산격'], x: 250, y: 242 },
  { match: ['계명대', '신당', '달서'], x: 224, y: 260 },
  { match: ['반월당', '삼덕', '중구'], x: 244, y: 258 },
  { match: ['원대', '비산', '서구'], x: 228, y: 245 }
]

function getPinCoords(item, index) {
  const haystack = `${item?.district || ''} ${item?.neighborhood || ''} ${item?.subway || ''} ${item?.title || ''}`
  const hubPos = HUB_XY.find((h) => h.match.some((kw) => haystack.includes(kw)))
  if (hubPos) {
    const jitterX = ((index % 3) - 1) * 7
    const jitterY = (Math.floor(index / 3) % 2 === 0 ? -1 : 1) * 4
    return { x: hubPos.x + jitterX, y: hubPos.y + jitterY }
  }
  const cityKey = Object.keys(CITY_XY).find((k) => (item?.city || '').includes(k)) || '서울'
  const base = CITY_XY[cityKey]
  const offsetX = ((index % 5) - 2) * 10
  const offsetY = ((Math.floor(index / 5) % 3) - 1) * 9
  return { x: base.x + offsetX, y: base.y + offsetY }
}

export default function KoreaMap({
  listings = [],
  selectedRegion = 'all',
  onSelectRegion,
  onSelectListing,
  hoveredListingId,
  highlightedId,
  onHoverListing,
  lang = 'KR'
}) {
  const [zoomScale, setZoomScale] = useState(1)
  const t = getT(lang)
  const activeId = hoveredListingId ?? highlightedId

  const regions = [
    { id: 'all', label: t.regionAll },
    { id: 'capital', label: t.regionCapital },
    { id: 'chungcheong', label: t.regionChungcheong },
    { id: 'gyeongbuk', label: t.regionGyeongbuk },
    { id: 'gyeongnam', label: t.regionGyeongnam },
    { id: 'jeolla', label: t.regionJeolla },
    { id: 'jeju', label: t.regionJeju }
  ]

  const regionCounts = useMemo(() => {
    return REGION_BUBBLES.map((rb) => ({
      ...rb,
      count: listings.filter((item) => rb.cities.some((c) => (item?.city || '').includes(c))).length
    }))
  }, [listings])

  const orderedListings = useMemo(() => {
    return [...listings].sort((a, b) => {
      if (a?.id === activeId) return 1
      if (b?.id === activeId) return -1
      return 0
    })
  }, [listings, activeId])

  const viewBox = useMemo(() => {
    const baseStr = REGION_VIEWBOX[selectedRegion] || REGION_VIEWBOX.all
    if (zoomScale === 1) return baseStr
    const [bx, by, bw, bh] = baseStr.split(' ').map(Number)
    const nw = bw / zoomScale
    const nh = bh / zoomScale
    const nx = bx + (bw - nw) / 2
    const ny = by + (bh - nh) / 2
    return `${nx.toFixed(1)} ${ny.toFixed(1)} ${nw.toFixed(1)} ${nh.toFixed(1)}`
  }, [selectedRegion, zoomScale])

  const handleRegionClick = (id) => {
    setZoomScale(1)
    if (onSelectRegion) onSelectRegion(id)
  }

  return (
    <div className="bg-slate-900 text-white rounded-none lg:rounded-2xl border border-slate-700 h-full flex flex-col overflow-hidden shadow-inner">
      <div className="px-3 py-2 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 shrink-0">
          {regions.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => handleRegionClick(reg.id)}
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
          <Navigation size={12} className="text-teal-400" /> {t.clickPinHint}
        </span>
      </div>

      <div className="relative flex-1 flex items-center justify-center bg-gradient-to-b from-slate-900 via-slate-800 to-teal-950/60 p-2 overflow-hidden">
        {/* Zoom Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1 bg-slate-900/90 border border-slate-700 rounded-xl p-1 shadow-lg">
          <button
            type="button"
            onClick={() => setZoomScale((z) => Math.min(2.2, Number((z + 0.3).toFixed(1))))}
            className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 transition"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            onClick={() => setZoomScale((z) => Math.max(0.8, Number((z - 0.3).toFixed(1))))}
            className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 transition"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut size={15} />
          </button>
          {(zoomScale !== 1 || selectedRegion !== 'all') && (
            <button
              type="button"
              onClick={() => handleRegionClick('all')}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-amber-300 transition border-t border-slate-700"
              title={t.reset}
              aria-label="Reset Map View"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>

        <svg viewBox={viewBox} className="w-full h-full max-h-[600px] select-none transition-all duration-300">
          {/* 대한민국 본토 및 제주도 실루엣 */}
          <path
            d="M115,65 L175,45 L235,58 L255,115 L275,180 L292,265 L272,312 L220,322 L175,335 L112,332 L96,275 L108,215 L92,165 L102,115 Z"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <ellipse cx="118" cy="382" rx="28" ry="12" fill="#1e293b" stroke="#334155" strokeWidth="2" />

          {/* 주요 도시 라벨 */}
          {Object.entries(CITY_XY).map(([name, pos]) => (
            <text
              key={name}
              x={pos.x}
              y={pos.y + 18}
              textAnchor="middle"
              fill="#64748b"
              fontSize="8.5"
              fontWeight="bold"
            >
              {name}
            </text>
          ))}

          {/* 권역별 매물 수 카운트 버블 */}
          {regionCounts.map((rb) => {
            if (rb.count === 0) return null
            const isSelected = selectedRegion === rb.id
            return (
              <g
                key={rb.id}
                transform={`translate(${rb.x}, ${rb.y})`}
                onClick={() => handleRegionClick(isSelected ? 'all' : rb.id)}
                className="cursor-pointer"
              >
                <circle
                  cx="0"
                  cy="0"
                  r="11"
                  fill={isSelected ? '#f59e0b' : '#0ea5e9'}
                  fillOpacity="0.22"
                  stroke={isSelected ? '#fbbf24' : '#38bdf8'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill="#e0f2fe"
                  fontSize="8"
                  fontWeight="bold"
                >
                  {rb.count}
                </text>
              </g>
            )
          })}

          {/* 개별 매물 가격 핀 */}
          {orderedListings.map((item, idx) => {
            if (!item) return null
            const { x, y } = getPinCoords(item, idx)
            const isHighlighted = activeId === item.id
            const label = `${Number(item.deposit || 0)}/${Number(item.monthly_rent || 0)}`
            return (
              <g
                key={item.id}
                transform={`translate(${x}, ${y}) scale(${isHighlighted ? 1.2 : 1})`}
                onClick={() => onSelectListing && onSelectListing(item)}
                onMouseEnter={() => onHoverListing && onHoverListing(item.id)}
                onMouseLeave={() => onHoverListing && onHoverListing(null)}
                className="cursor-pointer transition-transform duration-150"
              >
                {isHighlighted && (
                  <circle cx="0" cy="-6" r="24" fill="#f43f5e" opacity="0.32" />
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

        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-slate-900/85 border border-slate-700 px-3 py-1.5 rounded-lg text-[11px] text-slate-300 flex items-center gap-2 pointer-events-auto">
            <MapPin size={13} className="text-teal-400" />
            <span>{t.pinsShown} {listings.length}{t.unitCount ? ` ${t.unitCount}` : ''}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 bg-slate-900/85 border border-slate-700 px-2.5 py-1.5 rounded-lg text-[10px] text-slate-300">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-teal-700 border border-white/70" /> Active</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white/70" /> Hover</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-600 border border-white/70" /> {t.contracted}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
