import React, { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, DollarSign, RotateCcw, ArrowRight, Plus, Minus } from 'lucide-react'
import { getT, CITY_LABELS, translateListing, translatePhrase } from '../lib/i18n'
import { parseListingImages } from '../lib/supabase'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80'

const SOUTH_KOREA_BOUNDS = [
  [32.95, 124.5],
  [38.68, 131.1]
]

const REGION_CENTERS = {
  all: { center: [36.15, 127.85], zoom: 7 },
  capital: { center: [37.48, 126.95], zoom: 11 },
  chungcheong: { center: [36.36, 127.38], zoom: 11 },
  gyeongbuk: { center: [35.87, 128.58], zoom: 12 },
  gyeongnam: { center: [35.2, 129.08], zoom: 11 },
  jeolla: { center: [35.16, 126.85], zoom: 11 },
  jeju: { center: [33.42, 126.55], zoom: 10 }
}

const DISTRICT_CHIPS = {
  capital: [
    { id: '마포·홍대', center: [37.5602, 126.928], zoom: 14, kw: ['홍대', '연남'], labels: { KR: '서울 마포·홍대', EN: 'Seoul Mapo/Hongdae', VN: 'Seoul Hongdae', TH: 'โซล ฮงแด', CN: '首尔 麻浦·弘大', UZ: 'Seul Hongdae' } },
    { id: '용산·이태원', center: [37.5345, 126.994], zoom: 14, kw: ['이태원', '용산'], labels: { KR: '서울 용산·이태원', EN: 'Seoul Yongsan/Itaewon', VN: 'Seoul Itaewon', TH: 'โซล อิแทวอน', CN: '首尔 龙山·梨泰院', UZ: 'Seul Itaewon' } },
    { id: '강남구', center: [37.498, 127.0276], zoom: 14, kw: ['강남', '역삼'], labels: { KR: '서울 강남구', EN: 'Seoul Gangnam-gu', VN: 'Seoul Gangnam', TH: 'โซล กังนัม', CN: '首尔 江南区', UZ: 'Seul Gangnam' } },
    { id: '성동·성수', center: [37.5496, 127.0508], zoom: 14, kw: ['성수'], labels: { KR: '서울 성동·성수', EN: 'Seoul Seongsu', VN: 'Seoul Seongsu', TH: 'โซล ซองซู', CN: '首尔 圣水洞', UZ: 'Seul Seongsu' } },
    { id: '인천 연수·송도', center: [37.42, 126.67], zoom: 12, kw: ['송도', '인천'], labels: { KR: '인천 연수·송도', EN: 'Incheon Songdo', VN: 'Incheon Songdo', TH: 'อินชอน ซงโด', CN: '仁川 松岛', UZ: 'Incheon Songdo' } },
    { id: '수원 영통구', center: [37.2635, 127.0284], zoom: 13, kw: ['수원', '영통', '경기'], labels: { KR: '수원시 영통구', EN: 'Suwon Yeongtong-gu', VN: 'Suwon Yeongtong', TH: 'ซูวอน ยองทง', CN: '水原 灵通区', UZ: 'Suwon Yeongtong' } }
  ],
  chungcheong: [
    { id: '대전 유성구', center: [36.3504, 127.36], zoom: 12, kw: ['유성', '대전'], labels: { KR: '대전 유성구', EN: 'Daejeon Yuseong-gu', VN: 'Daejeon Yuseong', TH: 'แทจอน ยูซอง', CN: '大田 儒城区', UZ: 'Daejeon Yuseong' } }
  ],
  gyeongbuk: [
    { id: '대구 북구(경북대)', center: [35.888, 128.61], zoom: 13, kw: ['경북대', '산격', '북구'], labels: { KR: '대구 북구(경북대)', EN: 'Daegu Buk-gu (KNU)', VN: 'Daegu Buk-gu (KNU)', TH: 'แทกู บุกกู (KNU)', CN: '大邱 北区(庆北大)', UZ: 'Daegu Buk-gu (KNU)' } },
    { id: '대구 달서구(계명대)', center: [35.8554, 128.4875], zoom: 13, kw: ['계명대', '달서', '신당'], labels: { KR: '대구 달서구(계명대)', EN: 'Daegu Dalseo (Keimyung)', VN: 'Daegu Dalseo', TH: 'แทกู ดัลซอ', CN: '大邱 达西区(启明大)', UZ: 'Daegu Dalseo' } },
    { id: '대구 중구(반월당)', center: [35.8671, 128.6066], zoom: 13, kw: ['반월당', '중구', '삼덕'], labels: { KR: '대구 중구(반월당)', EN: 'Daegu Jung-gu', VN: 'Daegu Jung-gu', TH: 'แทกู จุงกู', CN: '大邱 中区(半月堂)', UZ: 'Daegu Jung-gu' } },
    { id: '대구 서구', center: [35.865, 128.56], zoom: 13, kw: ['원대', '서구', '비산'], labels: { KR: '대구 서구', EN: 'Daegu Seo-gu', VN: 'Daegu Seo-gu', TH: 'แทกู ซอกู', CN: '大邱 西区', UZ: 'Daegu Seo-gu' } }
  ],
  gyeongnam: [
    { id: '부산 해운대구', center: [35.163, 129.163], zoom: 13, kw: ['해운대'], labels: { KR: '부산 해운대구', EN: 'Busan Haeundae-gu', VN: 'Busan Haeundae', TH: 'ปูซาน แฮอุนแด', CN: '釜山 海云台区', UZ: 'Busan Haeundae' } },
    { id: '부산 부산진구(서면)', center: [35.158, 129.059], zoom: 13, kw: ['서면'], labels: { KR: '부산 진구(서면)', EN: 'Busan Seomyeon', VN: 'Busan Seomyeon', TH: 'ปูซาน ซอมยอน', CN: '釜山 西面', UZ: 'Busan Seomyeon' } }
  ],
  jeolla: [
    { id: '광주 서구', center: [35.152, 126.889], zoom: 12, kw: ['광주'], labels: { KR: '광주광역시', EN: 'Gwangju City', VN: 'TP Gwangju', TH: 'ควังจู', CN: '光州市', UZ: 'Gwangju' } }
  ],
  jeju: [
    { id: '제주시 연동', center: [33.489, 126.498], zoom: 12, kw: ['제주', '연동'], labels: { KR: '제주시 연동', EN: 'Jeju City', VN: 'TP Jeju', TH: 'เมืองเชจู', CN: '济州市', UZ: 'Jeju shahri' } }
  ]
}

const CITY_FALLBACK_COORDS = {
  '서울': { lat: 37.5565, lng: 126.978 },
  '인천': { lat: 37.3895, lng: 126.643 },
  '경기': { lat: 37.2636, lng: 127.0286 },
  '대전': { lat: 36.3504, lng: 127.3845 },
  '세종': { lat: 36.4801, lng: 127.289 },
  '대구': { lat: 35.8714, lng: 128.6014 },
  '부산': { lat: 35.1796, lng: 129.0756 },
  '울산': { lat: 35.5384, lng: 129.3114 },
  '광주': { lat: 35.1595, lng: 126.8526 },
  '제주': { lat: 33.489, lng: 126.4983 }
}

function resolveCoords(item, idx) {
  const lat = Number(item?.location_coords?.lat ?? item?.lat)
  const lng = Number(item?.location_coords?.lng ?? item?.lng)
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat > 32 && lat < 39) {
    return [lat, lng]
  }
  const cityKey = Object.keys(CITY_FALLBACK_COORDS).find((k) => (item?.city || '').includes(k)) || '서울'
  const base = CITY_FALLBACK_COORDS[cityKey]
  const offsetLat = ((idx % 4) - 1.5) * 0.008
  const offsetLng = (Math.floor(idx / 4) % 4 - 1.5) * 0.01
  return [base.lat + offsetLat, base.lng + offsetLng]
}

function formatAddressFromData(data, lang) {
  if (!data) return ''
  const admin = data.localityInfo?.administrative || []
  const parts = []

  let province = ''
  let district = ''
  let locality = data.locality || ''

  for (const item of admin) {
    if (item.adminLevel === 4) {
      province = item.name
    } else if (item.adminLevel === 6 || item.adminLevel === 5) {
      if (!district) district = item.name
    } else if (item.adminLevel === 8 || item.adminLevel === 7) {
      if (!locality) locality = item.name
    }
  }

  if (!province) province = data.city || data.principalSubdivision || ''

  if (province) parts.push(province)
  if (district && district !== province && !parts.includes(district)) parts.push(district)
  if (locality && locality !== district && !parts.includes(locality)) parts.push(locality)

  if (parts.length > 0) {
    return parts.join(lang === 'KR' || lang === 'CN' ? ' ' : ', ')
  }
  return data.locality || data.city || data.countryName || ''
}

const LANG_CODE_MAP = { KR: 'ko', EN: 'en', VN: 'vi', TH: 'th', CN: 'zh', UZ: 'uz' }

export default function KoreaMap({
  listings = [],
  selectedRegion = 'all',
  onSelectRegion,
  onSelectDistrictKeywords,
  onSelectListing,
  hoveredListingId,
  highlightedId,
  onHoverListing,
  lang = 'KR'
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const labelsLayerRef = useRef(null)
  const markersLayerRef = useRef(null)
  const clickLayerRef = useRef(null)
  const callbacksRef = useRef({ onSelectListing, onHoverListing })

  const [pinCurrency, setPinCurrency] = useState('KRW')
  const [activeDistrictId, setActiveDistrictId] = useState('')
  const [clickedLocation, setClickedLocation] = useState(null)
  const [addressLoading, setAddressLoading] = useState(false)
  const t = getT(lang)
  const activeId = hoveredListingId ?? highlightedId

  callbacksRef.current = { onSelectListing, onHoverListing }

  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)

  const regions = [
    { id: 'all', label: t.regionAll },
    { id: 'capital', label: t.regionCapital },
    { id: 'chungcheong', label: t.regionChungcheong },
    { id: 'gyeongbuk', label: t.regionGyeongbuk },
    { id: 'gyeongnam', label: t.regionGyeongnam },
    { id: 'jeolla', label: t.regionJeolla },
    { id: 'jeju', label: t.regionJeju }
  ]

  const districtChips = useMemo(() => {
    if (selectedRegion === 'all') {
      return [
        ...DISTRICT_CHIPS.capital.slice(0, 4),
        ...DISTRICT_CHIPS.gyeongbuk.slice(0, 2),
        ...DISTRICT_CHIPS.gyeongnam.slice(0, 1),
        ...DISTRICT_CHIPS.jeju
      ]
    }
    return DISTRICT_CHIPS[selectedRegion] || []
  }, [selectedRegion])

  const activeListing = useMemo(
    () => listings.find((item) => item?.id === activeId) || null,
    [listings, activeId]
  )

  const localizedPreview = activeListing ? translateListing(activeListing, lang) : null
  const activeThumb = activeListing
    ? activeListing.images?.[0] || parseListingImages(activeListing.image_url)[0] || FALLBACK_IMG
    : FALLBACK_IMG

  // Initialize Leaflet Map restricted strictly to South Korea bounds
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: REGION_CENTERS.all.center,
      zoom: REGION_CENTERS.all.zoom,
      minZoom: 7,
      maxZoom: 18,
      maxBounds: SOUTH_KOREA_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      attributionControl: true
    })

    // Use official OpenStreetMap standard tile server (free & stable, without watermark)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map)

    const labelsLayer = L.layerGroup().addTo(map)
    const markersLayer = L.layerGroup().addTo(map)
    const clickLayer = L.layerGroup().addTo(map)
    mapRef.current = map
    labelsLayerRef.current = labelsLayer
    markersLayerRef.current = markersLayer
    clickLayerRef.current = clickLayer

    map.on('click', (e) => {
      const { lat, lng } = e.latlng
      setClickedLocation({ lat, lng, address: '' })
    })

    const ro = new ResizeObserver(() => {
      map.invalidateSize()
    })
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      map.remove()
      mapRef.current = null
      labelsLayerRef.current = null
      markersLayerRef.current = null
      clickLayerRef.current = null
    }
  }, [])

  // Render localized city/si/gun labels in the active language
  useEffect(() => {
    const layer = labelsLayerRef.current
    const map = mapRef.current
    if (!layer || !map) return

    layer.clearLayers()
    Object.entries(CITY_LABELS).forEach(([krKey, info]) => {
      const label = info[lang] || info.EN || krKey
      const icon = L.divIcon({
        className: 'onethree-leaflet-icon',
        html: `<div class="onethree-city-label">${label}</div>`,
        iconSize: [0, 0]
      })
      const marker = L.marker([info.lat, info.lng], { icon, zIndexOffset: -100 })
      marker.on('click', () => {
        map.flyTo([info.lat, info.lng], 12, { duration: 0.6 })
      })
      marker.addTo(layer)
    })
  }, [lang])

  // Fly to region when selectedRegion changes
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    setActiveDistrictId('')
    const target = REGION_CENTERS[selectedRegion] || REGION_CENTERS.all
    map.flyTo(target.center, target.zoom, { duration: 0.6 })
  }, [selectedRegion])

  // Render listing price markers on Leaflet layer
  useEffect(() => {
    const layer = markersLayerRef.current
    if (!layer) return

    layer.clearLayers()

    listings.forEach((item, idx) => {
      if (!item) return
      const coords = resolveCoords(item, idx)
      const totalMan = Number(item.monthly_rent || 0) + Number(item.maintenance_fee || 0)
      const label =
        pinCurrency === 'USD'
          ? `$${toUsd(totalMan)}/m`
          : (lang === 'KR'
              ? `${Number(item.deposit || 0)}/${Number(item.monthly_rent || 0)}`
              : `${Number(item.deposit || 0)}/${Number(item.monthly_rent || 0)}${t.manUnit || '만'}`)

      const isActive = activeId === item.id
      const isContracted = item.status === 'contracted'
      const cls = [
        'onethree-map-pin',
        isContracted ? 'is-contracted' : '',
        isActive ? 'is-active' : ''
      ]
        .filter(Boolean)
        .join(' ')

      const localized = translateListing(item, lang)
      const tooltipTitle = localized.displayTitle || item.title
      const tooltipSub = localized.displaySubway || localized.displayNeighborhood || item.city

      const icon = L.divIcon({
        className: 'onethree-leaflet-icon',
        html: `<div class="${cls}" title="${tooltipTitle}">${label}</div>`,
        iconSize: [0, 0]
      })

      const marker = L.marker(coords, {
        icon,
        zIndexOffset: isActive ? 1000 : 10
      })

      marker.bindTooltip(`<b>${tooltipTitle}</b><br/><span style="font-size:11px;color:#0f766e;">${label} · ${tooltipSub}</span>`, {
        direction: 'top',
        offset: [0, -10],
        opacity: 0.95
      })

      marker.on('click', () => {
        if (callbacksRef.current.onSelectListing) {
          callbacksRef.current.onSelectListing(item)
        }
      })
      marker.on('mouseover', () => {
        if (callbacksRef.current.onHoverListing) {
          callbacksRef.current.onHoverListing(item.id)
        }
      })
      marker.on('mouseout', () => {
        if (callbacksRef.current.onHoverListing) {
          callbacksRef.current.onHoverListing(null)
        }
      })

      marker.addTo(layer)
    })
  }, [listings, pinCurrency, activeId, lang, t])

  const handleDistrictClick = (chip) => {
    const nextId = activeDistrictId === chip.id ? '' : chip.id
    setActiveDistrictId(nextId)
    if (nextId) {
      mapRef.current?.flyTo(chip.center, chip.zoom, { duration: 0.6 })
      if (onSelectDistrictKeywords) onSelectDistrictKeywords(chip.kw)
    } else {
      const target = REGION_CENTERS[selectedRegion] || REGION_CENTERS.all
      mapRef.current?.flyTo(target.center, target.zoom, { duration: 0.6 })
      if (onSelectDistrictKeywords) onSelectDistrictKeywords([])
    }
  }

  // Reverse Geocoding & Multilingual Address Translation for Map Clicks
  useEffect(() => {
    if (!clickedLocation?.lat || !clickedLocation?.lng) return
    let isCancelled = false
    setAddressLoading(true)

    const targetLangCode = LANG_CODE_MAP[lang] || 'ko'
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${clickedLocation.lat}&longitude=${clickedLocation.lng}&localityLanguage=${targetLangCode}`

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Network error')
        return res.json()
      })
      .then((data) => {
        if (isCancelled) return
        const formatted = formatAddressFromData(data, lang)
        const translated = translatePhrase(formatted, lang)
        setClickedLocation((prev) =>
          prev
            ? {
                ...prev,
                address: translated || formatted || `${prev.lat.toFixed(4)}, ${prev.lng.toFixed(4)}`
              }
            : null
        )
      })
      .catch(() => {
        if (isCancelled) return
        setClickedLocation((prev) =>
          prev ? { ...prev, address: `${prev.lat.toFixed(4)}, ${prev.lng.toFixed(4)}` } : null
        )
      })
      .finally(() => {
        if (!isCancelled) setAddressLoading(false)
      })

    return () => {
      isCancelled = true
    }
  }, [clickedLocation?.lat, clickedLocation?.lng, lang])

  // Render Click Marker & Direct Map Leaflet Popup
  useEffect(() => {
    const layer = clickLayerRef.current
    if (!layer) return
    layer.clearLayers()

    if (!clickedLocation) return

    const icon = L.divIcon({
      className: 'onethree-leaflet-icon',
      html: `<div class="w-8 h-8 bg-rose-600 border-2 border-white text-white font-extrabold rounded-full flex items-center justify-center shadow-xl transform -translate-x-1/2 -translate-y-1/2 text-sm animate-bounce">📍</div>`,
      iconSize: [0, 0]
    })

    const marker = L.marker([clickedLocation.lat, clickedLocation.lng], {
      icon,
      zIndexOffset: 3000
    })

    const titleText = t.clickedAddressTitle || '선택한 위치 주소'
    const loadingText = t.loadingAddress || '주소 번역 조회 중...'
    const displayAddr = addressLoading
      ? `<span style="color:#d97706; font-size:13px; font-weight:600;">⏳ ${loadingText}</span>`
      : `<span style="color:#0f172a; font-size:14px; font-weight:800;">${clickedLocation.address || '주소 정보'}</span>`

    const popupHtml = `
      <div style="font-family: system-ui, -apple-system, sans-serif; padding: 6px 8px; min-width: 210px; max-width: 290px; text-align: left;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; border-bottom: 1.5px solid #0f766e; padding-bottom: 4px;">
          <span style="font-size: 11px; font-weight: 800; color: #0f766e;">📍 ${titleText}</span>
          <span style="font-size: 10px; font-weight: 800; background: #0f766e; color: #ffffff; padding: 1.5px 6px; border-radius: 4px;">${lang}</span>
        </div>
        <div style="line-height: 1.45; word-break: keep-all; margin-bottom: 6px;">
          ${displayAddr}
        </div>
        <div style="font-size: 10px; font-weight: 600; color: #94a3b8; border-top: 1px dashed #e2e8f0; padding-top: 4px;">
          좌표: ${clickedLocation.lat.toFixed(5)}, ${clickedLocation.lng.toFixed(5)}
        </div>
      </div>
    `

    marker.bindPopup(popupHtml, {
      offset: [0, -14],
      autoPan: true,
      closeButton: true
    }).openPopup()

    marker.addTo(layer)
  }, [clickedLocation, addressLoading, lang, t])

  const handleZoomIn = () => mapRef.current?.zoomIn()
  const handleZoomOut = () => mapRef.current?.zoomOut()
  const handleResetView = () => {
    setActiveDistrictId('')
    if (onSelectDistrictKeywords) onSelectDistrictKeywords([])
    if (onSelectRegion) onSelectRegion('all')
    mapRef.current?.flyTo(REGION_CENTERS.all.center, REGION_CENTERS.all.zoom, { duration: 0.6 })
  }

  return (
    <div className="bg-white rounded-none lg:rounded-2xl border border-slate-200 h-full flex flex-col overflow-hidden shadow-sm">
      {/* Row 1: South Korea Regions + Currency Switch */}
      <div className="px-3 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
        <div className="flex items-center gap-1 shrink-0">
          {regions.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => {
                if (onSelectDistrictKeywords) onSelectDistrictKeywords([])
                onSelectRegion && onSelectRegion(reg.id)
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                selectedRegion === reg.id
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-[11px] font-extrabold shrink-0">
          <button
            type="button"
            onClick={() => setPinCurrency('KRW')}
            className={`px-2 py-0.5 rounded-md transition ${
              pinCurrency === 'KRW' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.pinModeKrw}
          </button>
          <button
            type="button"
            onClick={() => setPinCurrency('USD')}
            className={`px-2 py-0.5 rounded-md transition flex items-center gap-0.5 ${
              pinCurrency === 'USD' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <DollarSign size={10} /> USD
          </button>
        </div>
      </div>

      {/* Row 2: Localized Si·Gun·Gu (시·군·구) Quick Drill-down */}
      {districtChips.length > 0 && (
        <div className="px-3 py-1.5 bg-slate-50/90 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <span className="text-[10px] font-extrabold text-slate-400 shrink-0 uppercase">
            {t.allDistricts}:
          </span>
          {districtChips.map((chip) => {
            const isSel = activeDistrictId === chip.id
            const label = chip.labels?.[lang] || chip.labels?.EN || chip.id
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleDistrictClick(chip)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition ${
                  isSel
                    ? 'bg-slate-900 text-amber-300 border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-500'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      )}

      {/* Real Leaflet South Korea Map Canvas */}
      <div className="relative flex-1 min-h-0 bg-slate-100">
        <div ref={containerRef} className="w-full h-full z-10" />

        {/* Map Zoom Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-col bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-2 hover:bg-slate-50 text-slate-700 border-b border-slate-100 transition"
            aria-label="Zoom In"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2 hover:bg-slate-50 text-slate-700 border-b border-slate-100 transition"
            aria-label="Zoom Out"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="p-2 hover:bg-slate-50 text-teal-700 transition"
            title={t.reset}
            aria-label="Reset Map View"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        {/* Pin Count & South Korea Map Badge */}
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-700 shadow-sm flex items-center gap-1.5 pointer-events-none">
          <MapPin size={13} className="text-teal-700" />
          <span>{t.clickPinHint} · {t.pinsShown} {listings.length}{t.unitCount ? ` ${t.unitCount}` : ''}</span>
        </div>

        {/* Translated Floating Preview Card on Pin/Card Hover */}
        {activeListing && localizedPreview && (
          <div
            onClick={() => onSelectListing && onSelectListing(activeListing)}
            className="absolute bottom-3 right-3 z-20 w-72 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 p-2.5 flex items-center gap-2.5 cursor-pointer hover:border-teal-500 transition"
          >
            <img
              src={activeThumb}
              alt={localizedPreview.displayTitle || activeListing.title}
              className="w-14 h-14 rounded-lg object-cover shrink-0 bg-slate-200"
              onError={(e) => { e.target.src = FALLBACK_IMG }}
            />
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[11px] font-bold text-slate-900 truncate">
                {localizedPreview.displayTitle || activeListing.title}
              </p>
              <p className="text-xs font-black text-teal-800">
                {activeListing.deposit} / {activeListing.monthly_rent}{t.manUnit} · ~${toUsd(Number(activeListing.monthly_rent || 0) + Number(activeListing.maintenance_fee || 0))}/mo
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {localizedPreview.displaySubway || localizedPreview.displayNeighborhood || activeListing.city}
              </p>
            </div>
            <ArrowRight size={15} className="text-teal-700 shrink-0" />
          </div>
        )}
      </div>
    </div>
  )
}
