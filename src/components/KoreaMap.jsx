import React, { useState, useMemo } from 'react'
import { MapPin, Navigation, ZoomIn, ZoomOut, Compass, Sparkles, Building2 } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'

const REGIONS = [
  { id: 'all', labelKr: '전국', labelEn: 'All Korea' },
  { id: 'capital', labelKr: '수도권', labelEn: 'Seoul Metro' },
  { id: 'chungcheong', labelKr: '충청', labelEn: 'Chungcheong' },
  { id: 'gyeongbuk', labelKr: '대구·경북', labelEn: 'Daegu·GB' },
  { id: 'gyeongnam', labelKr: '부산·경남', labelEn: 'Busan·GN' },
  { id: 'jeolla', labelKr: '호남', labelEn: 'Jeolla' },
  { id: 'jeju', labelKr: '제주', labelEn: 'Jeju' }
]

const REGION_BUBBLES = [
  { id: 'capital', label: '수도권', cities: ['서울', '인천', '경기'], x: 145, y: 92 },
  { id: 'chungcheong', label: '충청', cities: ['대전', '세종', '충남', '충북'], x: 162, y: 192 },
  { id: 'gyeongbuk', label: '대구·경북', cities: ['대구', '경북'], x: 244, y: 222 },
  { id: 'gyeongnam', label: '부산·경남', cities: ['부산', '울산', '경남'], x: 266, y: 274 },
  { id: 'jeolla', label: '호남', cities: ['광주', '전남', '전북'], x: 125, y: 274 },
  { id: 'jeju', label: '제주', cities: ['제주'], x: 118, y: 362 }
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
  const isEn = lang !== 'KR'
  const activeId = hoveredListingId ?? highlightedId
  const [zoomLevel, setZoomLevel] = useState(1)
  const [internalHoverId, setInternalHoverId] = useState(null)

  const regionCounts = useMemo(() => {
    return REGION_BUBBLES.map((rb) => ({
      ...rb,
      count: listings.filter((item) => rb.cities.some((c) => (item?.city || '').includes(c))).length
    }))
  }, [listings])

  const effectiveHoveredItem = useMemo(() => {
    const targetId = internalHoverId || activeId
    if (!targetId) return null
    return listings.find((item) => item?.id === targetId) || null
  }, [internalHoverId, activeId, listings])

  const handleZoom = (delta) => {
    setZoomLevel((prev) => Math.min(1.8, Math.max(0.85, Math.round((prev + delta) * 10) / 10)))
  }

  const handleResetZoom = () => {
    setZoomLevel(1)
    if (onSelectRegion) onSelectRegion('all')
  }

  return (
    <div className="bg-slate-900 text-white rounded-none lg:rounded-2xl border border-slate-700/80 h-full flex flex-col overflow-hidden shadow-2xl relative select-none">
      {/* Top Controls Bar */}
      <div className="px-3 py-2 bg-slate-800/95 border-b border-slate-700/80 flex items-center justify-between gap-2 overflow-x-auto z-20 shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          {REGIONS.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => onSelectRegion && onSelectRegion(reg.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap transition-all ${
                selectedRegion === reg.id
                  ? 'bg-teal-500 text-white shadow-md shadow-teal-500/30 ring-1 ring-teal-300'
                  : 'bg-slate-700/80 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {isEn ? reg.labelEn : reg.labelKr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-300 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 bg-slate-700/60 px-2 py-0.5 rounded text-teal-300 font-semibold">
            <Sparkles size={11} /> {isEn ? 'Dabang/Zigbang Pins' : '실시간 실거래가 핀'}
          </span>
          <span className="font-bold text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 rounded-full">
            {listings.length}{isEn ? ' pins' : '개 매물'}
          </span>
        </div>
      </div>

      <div className="relative flex-1 flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-teal-950/70 p-2 overflow-hidden">
        {/* Floating Zoom & Reset Toolbar */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-700/90 shadow-xl backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleZoom(0.2)}
            title="지도 확대"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-teal-600 text-white flex items-center justify-center transition"
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.2)}
            title="지도 축소"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-teal-600 text-white flex items-center justify-center transition"
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            title="전국 보기 초기화"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-amber-600 text-amber-300 flex items-center justify-center transition"
          >
            <Compass size={16} />
          </button>
        </div>

        {/* Floating Bottom Left Notice */}
        <div className="absolute bottom-3 left-3 z-20 bg-slate-900/90 backdrop-blur border border-slate-700 px-3 py-1.5 rounded-xl text-[11px] text-slate-300 flex items-center gap-2 shadow-lg">
          <Navigation size={13} className="text-teal-400 shrink-0" />
          <span>{isEn ? 'Click any pin to inspect verified details' : '핀 클릭 시 해당 매물 상세 정보 열람'}</span>
        </div>

        {/* Hover Floating Mini Card Preview */}
        {effectiveHoveredItem && (
          <div
            onClick={() => onSelectListing && onSelectListing(effectiveHoveredItem)}
            className="absolute top-4 left-4 z-30 max-w-xs bg-slate-900/95 border border-teal-500/70 rounded-xl p-2.5 shadow-2xl backdrop-blur-md cursor-pointer flex gap-2.5 items-center ring-2 ring-teal-400/30"
          >
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-800 shrink-0">
              <img
                src={effectiveHoveredItem.images?.[0] || parseListingImages(effectiveHoveredItem.image_url)[0] || FALLBACK_IMG}
                alt=""
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = FALLBACK_IMG }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold text-teal-400 flex items-center gap-1">
                <Building2 size={10} /> {effectiveHoveredItem.neighborhood || effectiveHoveredItem.city} · {effectiveHoveredItem.subway || '역세권'}
              </p>
              <h4 className="text-xs font-bold text-white truncate">{effectiveHoveredItem.title}</h4>
              <p className="text-xs font-black text-amber-300 mt-0.5">
                {effectiveHoveredItem.transaction_type || '월세'} {Number(effectiveHoveredItem.deposit || 0)} / {Number(effectiveHoveredItem.monthly_rent || 0)}만
              </p>
              <p className="text-[10px] text-slate-400">
                {effectiveHoveredItem.roomCount || '원룸'} · {effectiveHoveredItem.area_m2 || 23}m² · {effectiveHoveredItem.floor || '3층'}
              </p>
            </div>
          </div>
        )}

        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoomLevel})` }}
        >
        <svg viewBox="0 0 380 420" className="w-full h-full max-h-[600px] select-none">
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
                onClick={() => onSelectRegion && onSelectRegion(isSelected ? 'all' : rb.id)}
                onMouseEnter={() => setHoveredRegionId(rb.id)}
                onMouseLeave={() => setHoveredRegionId(selectedRegion)}
                className="cursor-pointer hover:scale-105 transition-transform duration-200"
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

          {/* 개별 매물 가격 핀 (직방/다방 특유의 가격 말풍선 배지) */}
          {listings.map((item, idx) => {
            if (!item) return null
            const { x, y } = getPinCoords(item, idx)
            const isHighlighted = activeId === item.id
            const isContracted = item.status === 'contracted'
            const dep = Number(item.deposit || 0)
            const rent = Number(item.monthly_rent || 0)
            const isJeonse = (item.transaction_type || '').includes('전세')
            const label = isJeonse ? `전세 ${dep >= 10000 ? `${(dep / 10000).toFixed(1)}억` : `${dep}만`}` : `${dep}/${rent}`

            const bgFill = isHighlighted
              ? '#f43f5e'
              : isContracted
              ? '#475569'
              : isJeonse
              ? '#0284c7'
              : '#0f766e'

            return (
              <g
                key={item.id}
                transform={`translate(${x}, ${y}) scale(${isHighlighted ? 1.25 : 1})`}
                onClick={() => onSelectListing && onSelectListing(item)}
                onMouseEnter={() => {
                  setInternalHoverId(item.id)
                  if (onHoverListing) onHoverListing(item.id)
                }}
                onMouseLeave={() => {
                  setInternalHoverId(null)
                  if (onHoverListing) onHoverListing(null)
                }}
                className="cursor-pointer transition-transform duration-150 hover:scale-115 drop-shadow-md"
              >
                {isHighlighted && (
                  <circle cx="0" cy="-6" r="26" fill="#f43f5e" opacity="0.38" className="animate-pulse" />
                )}
                <rect
                  x={isHighlighted ? -28 : -24}
                  y={isHighlighted ? -19 : -16}
                  width={isHighlighted ? 56 : 48}
                  height={isHighlighted ? 22 : 18}
                  rx="9"
                  fill={bgFill}
                  stroke="#ffffff"
                  strokeWidth={isHighlighted ? '2' : '1.2'}
                />
                <polygon points={isHighlighted ? "-4,3 4,3 0,7" : "-3,2 3,2 0,5"} fill={bgFill} />
                <text
                  x="0"
                  y={isHighlighted ? -5 : -4.5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={isHighlighted ? '10' : '8.5'}
                  fontWeight="800"
                  letterSpacing="-0.3px"
                >
                  {label}
                </text>
              </g>
            )
          })}
        </svg>
        </div>
      </div>
    </div>
  )
}
