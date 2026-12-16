import React, { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, DollarSign, RotateCcw, ArrowRight, Plus, Minus } from 'lucide-react'
import { getT } from '../lib/i18n'
import { parseListingImages } from '../lib/supabase'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80'

const REGION_CENTERS = {
  all: { center: [36.35, 127.85], zoom: 7 },
  capital: { center: [37.48, 126.95], zoom: 11 },
  chungcheong: { center: [36.45, 127.38], zoom: 10 },
  gyeongbuk: { center: [35.87, 128.58], zoom: 12 },
  gyeongnam: { center: [35.18, 129.08], zoom: 11 },
  jeolla: { center: [35.16, 126.85], zoom: 11 },
  jeju: { center: [33.42, 126.55], zoom: 10 }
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
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersLayerRef = useRef(null)
  const markersMapRef = useRef(new Map())
  const callbacksRef = useRef({ onSelectListing, onHoverListing })

  const [pinCurrency, setPinCurrency] = useState('KRW')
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

  const activeListing = useMemo(
    () => listings.find((item) => item?.id === activeId) || null,
    [listings, activeId]
  )

  const activeThumb = activeListing
    ? activeListing.images?.[0] || parseListingImages(activeListing.image_url)[0] || FALLBACK_IMG
    : FALLBACK_IMG

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: REGION_CENTERS.all.center,
      zoom: REGION_CENTERS.all.zoom,
      zoomControl: false,
      attributionControl: true
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map)

    const layer = L.layerGroup().addTo(map)
    mapRef.current = map
    markersLayerRef.current = layer

    const ro = new ResizeObserver(() => {
      map.invalidateSize()
    })
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      map.remove()
      mapRef.current = null
      markersLayerRef.current = null
      markersMapRef.current.clear()
    }
  }, [])

  // Fly to region when selectedRegion changes
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const target = REGION_CENTERS[selectedRegion] || REGION_CENTERS.all
    map.flyTo(target.center, target.zoom, { duration: 0.6 })
  }, [selectedRegion])

  // Render listing price markers on Leaflet layer
  useEffect(() => {
    const layer = markersLayerRef.current
    if (!layer) return

    layer.clearLayers()
    markersMapRef.current.clear()

    listings.forEach((item, idx) => {
      if (!item) return
      const coords = resolveCoords(item, idx)
      const totalMan = Number(item.monthly_rent || 0) + Number(item.maintenance_fee || 0)
      const label =
        pinCurrency === 'USD'
          ? `$${toUsd(totalMan)}/m`
          : `${Number(item.deposit || 0)}/${Number(item.monthly_rent || 0)}`

      const isActive = activeId === item.id
      const isContracted = item.status === 'contracted'
      const cls = [
        'onethree-map-pin',
        isContracted ? 'is-contracted' : '',
        isActive ? 'is-active' : ''
      ]
        .filter(Boolean)
        .join(' ')

      const icon = L.divIcon({
        className: 'onethree-leaflet-icon',
        html: `<div class="${cls}">${label}</div>`,
        iconSize: [0, 0]
      })

      const marker = L.marker(coords, {
        icon,
        zIndexOffset: isActive ? 1000 : 0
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
      markersMapRef.current.set(item.id, marker)
    })
  }, [listings, pinCurrency, activeId])

  const handleZoomIn = () => mapRef.current?.zoomIn()
  const handleZoomOut = () => mapRef.current?.zoomOut()
  const handleResetView = () => {
    if (onSelectRegion) onSelectRegion('all')
    mapRef.current?.flyTo(REGION_CENTERS.all.center, REGION_CENTERS.all.zoom, { duration: 0.6 })
  }

  return (
    <div className="bg-white rounded-none lg:rounded-2xl border border-slate-200 h-full flex flex-col overflow-hidden shadow-sm">
      {/* Top Region & Currency Toolbar */}
      <div className="px-3 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
        <div className="flex items-center gap-1 shrink-0">
          {regions.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => onSelectRegion && onSelectRegion(reg.id)}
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

      {/* Real Leaflet Map Canvas */}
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

        {/* Pin Count Badge */}
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-700 shadow-sm flex items-center gap-1.5 pointer-events-none">
          <MapPin size={13} className="text-teal-700" />
          <span>{t.pinsShown} {listings.length}{t.unitCount ? ` ${t.unitCount}` : ''}</span>
        </div>

        {/* Floating Preview Card on Pin/Card Hover */}
        {activeListing && (
          <div
            onClick={() => onSelectListing && onSelectListing(activeListing)}
            className="absolute bottom-3 right-3 z-20 w-72 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 p-2.5 flex items-center gap-2.5 cursor-pointer hover:border-teal-500 transition"
          >
            <img
              src={activeThumb}
              alt={activeListing.title}
              className="w-14 h-14 rounded-lg object-cover shrink-0 bg-slate-200"
              onError={(e) => { e.target.src = FALLBACK_IMG }}
            />
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[11px] font-bold text-slate-900 truncate">{activeListing.title}</p>
              <p className="text-xs font-black text-teal-800">
                {activeListing.deposit} / {activeListing.monthly_rent}{t.manUnit} · ~${toUsd(Number(activeListing.monthly_rent || 0) + Number(activeListing.maintenance_fee || 0))}/mo
              </p>
              <p className="text-[10px] text-slate-500 truncate">{activeListing.subway || activeListing.neighborhood}</p>
            </div>
            <ArrowRight size={15} className="text-teal-700 shrink-0" />
          </div>
        )}
      </div>
    </div>
  )
}
