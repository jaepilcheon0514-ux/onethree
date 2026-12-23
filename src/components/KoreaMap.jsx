import React, { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, RotateCcw, ArrowRight, Plus, Minus, Layers, Sun, CloudRain, Cloud, X } from 'lucide-react'
import { getT, CITY_LABELS, translateListing, translatePhrase } from '../lib/i18n'
import { parseListingImages } from '../lib/supabase'
import { fetchNeighborhoodWeather, formatManInCurrency } from '../lib/freeApis'
import { getListingBoostTier } from '../lib/commerceStore'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80'

const SOUTH_KOREA_BOUNDS = [
  [32.95, 124.5],
  [38.68, 131.1]
]

// 100% Free, Zero-API-Key Map Tile Providers
const TILE_STYLES = {
  voyager: {
    label: 'Proptech Clean',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attr: '&copy; OpenStreetMap &copy; CARTO'
  },
  dark: {
    label: 'Dark Pro',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attr: '&copy; OpenStreetMap &copy; CARTO'
  },
  osm: {
    label: 'Street OSM',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap contributors'
  }
}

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
    { id: '마포·홍대', center: [37.5602, 126.928], zoom: 14, kw: ['홍대', '연남'], labels: { KR: '서울 마포·홍대', EN: 'Seoul Hongdae', VN: 'Seoul Hongdae', TH: 'โซล ฮงแด', CN: '首尔 麻浦·弘大', UZ: 'Seul Hongdae' } },
    { id: '용산·한남', center: [37.5345, 126.998], zoom: 14, kw: ['이태원', '용산', '한남'], labels: { KR: '서울 용산·한남', EN: 'Seoul Hannam/Itaewon', VN: 'Seoul Itaewon', TH: 'โซล อิแทวอน', CN: '首尔 龙山·汉南', UZ: 'Seul Itaewon' } },
    { id: '강남구', center: [37.498, 127.0276], zoom: 14, kw: ['강남', '역삼'], labels: { KR: '서울 강남구', EN: 'Seoul Gangnam', VN: 'Seoul Gangnam', TH: 'โซล กังนัม', CN: '首尔 江南区', UZ: 'Seul Gangnam' } },
    { id: '성동·성수', center: [37.5476, 127.048], zoom: 14, kw: ['성수', '서울숲'], labels: { KR: '서울 성동·성수', EN: 'Seoul Seongsu', VN: 'Seoul Seongsu', TH: 'โซล ซองซู', CN: '首尔 圣水洞', UZ: 'Seul Seongsu' } },
    { id: '인천 송도', center: [37.42, 126.67], zoom: 12, kw: ['송도', '인천'], labels: { KR: '인천 송도', EN: 'Incheon Songdo', VN: 'Incheon Songdo', TH: 'อินชอน ซงโด', CN: '仁川 松岛', UZ: 'Incheon Songdo' } },
    { id: '수원 영통', center: [37.2635, 127.0284], zoom: 13, kw: ['수원', '영통', '경기'], labels: { KR: '수원 영통', EN: 'Suwon Yeongtong', VN: 'Suwon Yeongtong', TH: 'ซูวอน ยองทง', CN: '水原 灵通', UZ: 'Suwon Yeongtong' } }
  ],
  chungcheong: [
    { id: '대전 유성구', center: [36.3504, 127.36], zoom: 12, kw: ['유성', '대전'], labels: { KR: '대전 유성구', EN: 'Daejeon Yuseong', VN: 'Daejeon Yuseong', TH: 'แทจอน ยูซอง', CN: '大田 儒城区', UZ: 'Daejeon Yuseong' } }
  ],
  gyeongbuk: [
    { id: '대구 경북대', center: [35.888, 128.61], zoom: 13, kw: ['경북대', '산격', '북구'], labels: { KR: '대구 북구(경북대)', EN: 'Daegu KNU', VN: 'Daegu KNU', TH: 'แทกู KNU', CN: '大邱 庆北大', UZ: 'Daegu KNU' } },
    { id: '대구 계명대', center: [35.8554, 128.4875], zoom: 13, kw: ['계명대', '달서', '신당'], labels: { KR: '대구 달서(계명대)', EN: 'Daegu Keimyung', VN: 'Daegu Dalseo', TH: 'แทกู ดัลซอ', CN: '大邱 启明大', UZ: 'Daegu Dalseo' } },
    { id: '대구 반월당', center: [35.8671, 128.6066], zoom: 13, kw: ['반월당', '중구', '삼덕'], labels: { KR: '대구 중구(반월당)', EN: 'Daegu Jung-gu', VN: 'Daegu Jung-gu', TH: 'แทกู จุงกู', CN: '大邱 半月堂', UZ: 'Daegu Jung-gu' } }
  ],
  gyeongnam: [
    { id: '부산 해운대·마린시티', center: [35.16, 129.152], zoom: 13, kw: ['해운대', '마린'], labels: { KR: '부산 해운대·마린', EN: 'Busan Haeundae', VN: 'Busan Haeundae', TH: 'ปูซาน แฮอุนแด', CN: '釜山 海云台', UZ: 'Busan Haeundae' } },
    { id: '부산 서면', center: [35.158, 129.059], zoom: 13, kw: ['서면'], labels: { KR: '부산 서면', EN: 'Busan Seomyeon', VN: 'Busan Seomyeon', TH: 'ปูซาน ซอมยอน', CN: '釜山 西面', UZ: 'Busan Seomyeon' } }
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
    if (item.adminLevel === 4) province = item.name
    else if (item.adminLevel === 6 || item.adminLevel === 5) { if (!district) district = item.name }
    else if (item.adminLevel === 8 || item.adminLevel === 7) { if (!locality) locality = item.name }
  }
  if (!province) province = data.city || data.principalSubdivision || ''
  if (province) parts.push(province)
  if (district && district !== province && !parts.includes(district)) parts.push(district)
  if (locality && locality !== district && !parts.includes(locality)) parts.push(locality)
  if (parts.length > 0) return parts.join(lang === 'KR' || lang === 'CN' ? ' ' : ', ')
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
  lang = 'KR',
  currency = 'KRW',
  rates,
  commerceState
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const tileLayerRef = useRef(null)
  const labelsLayerRef = useRef(null)
  const markersLayerRef = useRef(null)
  const clickLayerRef = useRef(null)
  const callbacksRef = useRef({ onSelectListing, onHoverListing })

  const [tileStyle, setTileStyle] = useState('voyager')
  const [activeDistrictId, setActiveDistrictId] = useState('')
  const [clickedLocation, setClickedLocation] = useState(null)
  const [addressLoading, setAddressLoading] = useState(false)
  const [regionWeather, setRegionWeather] = useState(null)

  const t = getT(lang)
  const activeId = hoveredListingId ?? highlightedId
  callbacksRef.current = { onSelectListing, onHoverListing }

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

  const marketStats = useMemo(() => {
    if (!listings.length) return { avgDeposit: 0, avgRent: 0, boosted: 0 }
    const avgDeposit = Math.round(listings.reduce((s, l) => s + Number(l.deposit || 0), 0) / listings.length)
    const wolse = listings.filter((l) => Number(l.monthly_rent || 0) > 0)
    const avgRent = wolse.length
      ? Math.round(wolse.reduce((s, l) => s + Number(l.monthly_rent || 0), 0) / wolse.length)
      : 0
    const boosted = listings.filter((l) => getListingBoostTier(l, commerceState) !== 'none').length
    return { avgDeposit, avgRent, boosted }
  }, [listings, commerceState])

  const activeListing = useMemo(
    () => listings.find((item) => item?.id === activeId) || null,
    [listings, activeId]
  )

  const localizedPreview = activeListing ? translateListing(activeListing, lang) : null
  const activeThumb = activeListing
    ? activeListing.images?.[0] || parseListingImages(activeListing.image_url)[0] || FALLBACK_IMG
    : FALLBACK_IMG

  // Initialize Leaflet Map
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

    const initialTile = L.tileLayer(TILE_STYLES.voyager.url, {
      attribution: TILE_STYLES.voyager.attr,
      maxZoom: 19
    }).addTo(map)

    tileLayerRef.current = initialTile
    labelsLayerRef.current = L.layerGroup().addTo(map)
    markersLayerRef.current = L.layerGroup().addTo(map)
    clickLayerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    map.on('click', (e) => {
      const { lat, lng } = e.latlng
      setClickedLocation({ lat, lng, address: '', weather: null })
    })

    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Switch free tile style dynamically
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current)
    const cfg = TILE_STYLES[tileStyle] || TILE_STYLES.voyager
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attr,
      maxZoom: 19
    }).addTo(map)
  }, [tileStyle])

  // Fetch free Open-Meteo live weather for focused region
  useEffect(() => {
    const target = REGION_CENTERS[selectedRegion] || REGION_CENTERS.capital
    let alive = true
    fetchNeighborhoodWeather(target.center[0], target.center[1]).then((w) => {
      if (alive && w) setRegionWeather(w)
    })
    return () => { alive = false }
  }, [selectedRegion])

  // City Labels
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
      marker.on('click', () => map.flyTo([info.lat, info.lng], 12, { duration: 0.6 }))
      marker.addTo(layer)
    })
  }, [lang])

  // Fly to selected region
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    setActiveDistrictId('')
    const target = REGION_CENTERS[selectedRegion] || REGION_CENTERS.all
    map.flyTo(target.center, target.zoom, { duration: 0.6 })
  }, [selectedRegion])

  // Render listing price markers with Boosted & VIP styles
  useEffect(() => {
    const layer = markersLayerRef.current
    if (!layer) return
    layer.clearLayers()

    const activeDealsIds = new Set(
      (commerceState?.deals || [])
        .filter((d) => d.status !== 'refund_requested')
        .map((d) => String(d.listingId))
    )

    listings.forEach((item, idx) => {
      if (!item) return
      const coords = resolveCoords(item, idx)
      const totalMan = Number(item.monthly_rent || 0) + Number(item.maintenance_fee || 0)
      const boostTier = getListingBoostTier(item, commerceState)
      const isEscrow = activeDealsIds.has(String(item.id))

      const priceLabel = currency !== 'KRW'
        ? `${formatManInCurrency(totalMan, currency, rates)}/m`
        : `${Number(item.deposit || 0)}/${Number(item.monthly_rent || 0)}`

      const prefix = isEscrow
        ? '🔒 '
        : boostTier === 'super_top'
        ? '👑 '
        : item.isVipExclusive
        ? '💎 '
        : boostTier === 'featured'
        ? '⚡ '
        : ''

      const isActive = activeId === item.id
      const isContracted = item.status === 'contracted'
      const cls = [
        'onethree-map-pin',
        isContracted ? 'is-contracted' : '',
        isEscrow ? 'is-escrow' : '',
        !isEscrow && boostTier === 'super_top' ? 'is-super-top' : '',
        !isEscrow && boostTier !== 'super_top' && item.isVipExclusive ? 'is-vip' : '',
        !isEscrow && boostTier === 'featured' && !item.isVipExclusive ? 'is-featured' : '',
        isActive ? 'is-active' : ''
      ].filter(Boolean).join(' ')

      const localized = translateListing(item, lang)
      const tooltipTitle = localized.displayTitle || item.title

      const icon = L.divIcon({
        className: 'onethree-leaflet-icon',
        html: `<div class="${cls}" title="${tooltipTitle}">${prefix}${priceLabel}</div>`,
        iconSize: [0, 0]
      })

      const marker = L.marker(coords, {
        icon,
        zIndexOffset: isActive ? 2000 : boostTier === 'super_top' ? 600 : item.isVipExclusive ? 450 : 10
      })

      marker.on('click', () => callbacksRef.current.onSelectListing?.(item))
      marker.on('mouseover', () => callbacksRef.current.onHoverListing?.(item.id))
      marker.on('mouseout', () => callbacksRef.current.onHoverListing?.(null))
      marker.addTo(layer)
    })
  }, [listings, currency, rates, activeId, lang, commerceState])

  // Reverse Geocoding + Live Weather on Map Click (Zero Key!)
  useEffect(() => {
    if (!clickedLocation?.lat || !clickedLocation?.lng) return
    let isCancelled = false
    setAddressLoading(true)

    const targetLangCode = LANG_CODE_MAP[lang] || 'ko'
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${clickedLocation.lat}&longitude=${clickedLocation.lng}&localityLanguage=${targetLangCode}`

    Promise.all([
      fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetchNeighborhoodWeather(clickedLocation.lat, clickedLocation.lng).catch(() => null)
    ])
      .then(([geoData, weatherData]) => {
        if (isCancelled) return
        const formatted = formatAddressFromData(geoData, lang)
        const translated = translatePhrase(formatted, lang)
        setClickedLocation((prev) =>
          prev
            ? {
                ...prev,
                address: translated || formatted || `${prev.lat.toFixed(4)}, ${prev.lng.toFixed(4)}`,
                weather: weatherData
              }
            : null
        )
      })
      .finally(() => {
        if (!isCancelled) setAddressLoading(false)
      })

    return () => { isCancelled = true }
  }, [clickedLocation?.lat, clickedLocation?.lng, lang])

  // Render Click Pin on Leaflet (Clean React Card renders the address & weather!)
  useEffect(() => {
    const layer = clickLayerRef.current
    if (!layer) return
    layer.clearLayers()
    if (!clickedLocation) return

    const icon = L.divIcon({
      className: 'onethree-leaflet-icon',
      html: `<div class="w-7 h-7 bg-rose-600 border-2 border-white text-white font-extrabold rounded-full flex items-center justify-center shadow-xl transform -translate-x-1/2 -translate-y-1/2 text-xs">📍</div>`,
      iconSize: [0, 0]
    })
    L.marker([clickedLocation.lat, clickedLocation.lng], { icon, zIndexOffset: 3000 }).addTo(layer)
  }, [clickedLocation?.lat, clickedLocation?.lng])

  const handleDistrictClick = (chip) => {
    const nextId = activeDistrictId === chip.id ? '' : chip.id
    setActiveDistrictId(nextId)
    if (nextId) {
      mapRef.current?.flyTo(chip.center, chip.zoom, { duration: 0.6 })
      onSelectDistrictKeywords?.(chip.kw)
    } else {
      const target = REGION_CENTERS[selectedRegion] || REGION_CENTERS.all
      mapRef.current?.flyTo(target.center, target.zoom, { duration: 0.6 })
      onSelectDistrictKeywords?.([])
    }
  }

  const handleResetView = () => {
    setActiveDistrictId('')
    setClickedLocation(null)
    onSelectDistrictKeywords?.([])
    onSelectRegion?.('all')
    mapRef.current?.flyTo(REGION_CENTERS.all.center, REGION_CENTERS.all.zoom, { duration: 0.6 })
  }

  const WeatherIcon = regionWeather?.icon === 'rain' ? CloudRain : regionWeather?.icon === 'cloud' ? Cloud : Sun

  return (
    <div className="bg-white rounded-none lg:rounded-2xl border border-slate-200/90 h-full flex flex-col overflow-hidden shadow-sm">
      {/* Row 1: Regions + Live Weather + Free Tile Switcher */}
      <div className="px-3 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
        <div className="flex items-center gap-1 shrink-0">
          {regions.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => {
                onSelectDistrictKeywords?.([])
                onSelectRegion?.(reg.id)
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                selectedRegion === reg.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {regionWeather && (
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-900">
              <WeatherIcon size={13} className="text-amber-500" />
              <span>{regionWeather.temp}°C · {regionWeather.labelKr}</span>
            </div>
          )}

          {/* Zero-Key Map Theme Switcher */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-[10px] font-extrabold">
            <Layers size={11} className="text-slate-400 mx-1" />
            {Object.entries(TILE_STYLES).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTileStyle(key)}
                className={`px-2 py-0.5 rounded-md transition whitespace-nowrap ${
                  tileStyle === key
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Localized District Chips + Area Market Insight */}
      {districtChips.length > 0 && (
        <div className="px-3 py-1.5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase">{t.allDistricts}:</span>
            {districtChips.map((chip) => {
              const isSel = activeDistrictId === chip.id
              const label = chip.labels?.[lang] || chip.labels?.EN || chip.id
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleDistrictClick(chip)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition ${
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

          <div className="hidden md:flex items-center gap-2 text-[10px] font-extrabold text-slate-500 shrink-0">
            <span>평균 보증금 <strong className="text-slate-900">{marketStats.avgDeposit}만</strong></span>
            <span>·</span>
            <span>평균 월세 <strong className="text-teal-800">{marketStats.avgRent}만</strong></span>
            <span>·</span>
            <span className="text-amber-700">👑 상위부스트 {marketStats.boosted}</span>
          </div>
        </div>
      )}

      {/* Map Canvas */}
      <div className="relative flex-1 min-h-0 bg-slate-100">
        <div ref={containerRef} className="w-full h-full z-10" />

        {/* Map Zoom Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-col bg-white/95 backdrop-blur border border-slate-200 rounded-xl shadow-lg overflow-hidden">
          <button type="button" onClick={() => mapRef.current?.zoomIn()} className="p-2 hover:bg-slate-50 text-slate-700 border-b border-slate-100" aria-label="Zoom In">
            <Plus size={15} />
          </button>
          <button type="button" onClick={() => mapRef.current?.zoomOut()} className="p-2 hover:bg-slate-50 text-slate-700 border-b border-slate-100" aria-label="Zoom Out">
            <Minus size={15} />
          </button>
          <button type="button" onClick={handleResetView} className="p-2 hover:bg-slate-50 text-teal-700" title={t.reset} aria-label="Reset View">
            <RotateCcw size={14} />
          </button>
        </div>

        {/* Pin Legend & Count */}
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur border border-slate-200 px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 shadow-md flex flex-wrap items-center gap-2 pointer-events-none">
          <span className="flex items-center gap-1">
            <MapPin size={13} className="text-teal-700" />
            {listings.length}건 표시
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-[10px] text-amber-700 font-extrabold">👑 SUPER TOP</span>
          <span className="text-[10px] text-slate-800 font-extrabold">💎 VIP</span>
          <span className="text-[10px] text-indigo-700 font-extrabold">🔒 에스크로</span>
        </div>

        {/* Clean React Floating Card for Clicked Map Point (Replaces raw HTML popup!) */}
        {clickedLocation && !activeListing && (
          <div className="absolute top-3 left-3 z-20 w-72 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-teal-700 uppercase flex items-center gap-1">
                <MapPin size={12} /> 선택한 위치 실시간 분석
              </span>
              <button type="button" onClick={() => setClickedLocation(null)} className="text-slate-400 hover:text-slate-800">
                <X size={13} />
              </button>
            </div>
            <p className="text-xs font-extrabold text-slate-900 leading-snug">
              {addressLoading ? '무료 지오코딩 주소 조회 중...' : clickedLocation.address}
            </p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
              <span>{clickedLocation.lat.toFixed(4)}, {clickedLocation.lng.toFixed(4)}</span>
              {clickedLocation.weather && (
                <span className="font-bold text-sky-700">
                  {clickedLocation.weather.temp}°C · {clickedLocation.weather.labelKr} · 일조 {clickedLocation.weather.sunshineHrs}h
                </span>
              )}
            </div>
          </div>
        )}

        {/* Floating Preview Card on Pin/Card Hover */}
        {activeListing && localizedPreview && (
          <div
            onClick={() => onSelectListing?.(activeListing)}
            className="absolute bottom-3 right-3 z-20 w-76 max-w-[310px] bg-white/95 backdrop-blur text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-2.5 flex items-center gap-2.5 cursor-pointer hover:border-teal-500 transition"
          >
            <img
              src={activeThumb}
              alt={localizedPreview.displayTitle || activeListing.title}
              className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-200"
              onError={(e) => { e.target.src = FALLBACK_IMG }}
            />
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[11px] font-extrabold text-slate-900 truncate">
                {localizedPreview.displayTitle || activeListing.title}
              </p>
              <p className="text-xs font-black text-teal-800">
                {activeListing.deposit} / {activeListing.monthly_rent}{t.manUnit} · ~{formatManInCurrency(Number(activeListing.monthly_rent || 0) + Number(activeListing.maintenance_fee || 0), currency === 'KRW' ? 'USD' : currency, rates)}/mo
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                안전 {activeListing.safetyScore || 94}점 · {localizedPreview.displaySubway || activeListing.city}
              </p>
            </div>
            <ArrowRight size={15} className="text-teal-700 shrink-0" />
          </div>
        )}
      </div>
    </div>
  )
}
