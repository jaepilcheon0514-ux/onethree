import React from 'react'
import { MapPin, Heart, Images, Scale, ShieldCheck, Building2, Sparkles } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'
import { getT } from '../lib/i18n'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'

export default function ListingCard({
  listing,
  onSelect,
  isWishlisted,
  onToggleWishlist,
  isCompared,
  onToggleCompare,
  isHighlighted,
  onHover,
  lang = 'KR'
}) {
  if (!listing) return null

  const t = getT(lang)
  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)
  const rawTags =
    Array.isArray(listing.tags) && listing.tags.length > 0
      ? listing.tags.join(', ')
      : Array.isArray(listing.expat_tags) && listing.expat_tags.length > 0
      ? listing.expat_tags.join(', ')
      : String(listing.expat_tags || listing.tags || '')

  const photos =
    Array.isArray(listing.images) && listing.images.length > 0
      ? listing.images
      : parseListingImages(listing.image_url)
  const coverUrl = photos[0] || FALLBACK_IMG
  const isContracted = listing.status === 'contracted'

  const deposit = Number(listing.deposit || 0)
  const monthlyRent = Number(listing.monthly_rent || 0)
  const maintenanceFee = Number(listing.maintenance_fee || 0)
  const totalMonthly = monthlyRent + maintenanceFee
  const pyeong = (Number(listing.area_m2 || 23) / 3.3058).toFixed(1)

  const walkMatch = String(listing.subway || '').match(/(\d+)\s*분/)
  const walkBadge = walkMatch ? `${walkMatch[1]}min` : null

  const hasArc = rawTags.toLowerCase().includes('arc') || rawTags.includes('전입')
  const hasEnglish = rawTags.toLowerCase().includes('english')
  const isShortTerm =
    rawTags.toLowerCase().includes('short') ||
    rawTags.includes('단기') ||
    listing.transaction_type === '단기임대'

  return (
    <div
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
      onClick={() => onSelect && onSelect(listing)}
      className={`bg-white rounded-xl border transition-all p-2.5 flex gap-3 cursor-pointer relative group ${
        isHighlighted
          ? 'ring-2 ring-rose-500 border-rose-400 shadow-lg bg-rose-50/20'
          : 'border-slate-200 hover:border-teal-500 hover:shadow-md'
      }`}
    >
      {/* Left Thumbnail (w-32 h-28) */}
      <div className="relative w-32 h-28 shrink-0 rounded-lg overflow-hidden bg-slate-200">
        <img
          src={coverUrl}
          alt={listing.title || 'Listing'}
          className={`w-full h-full object-cover transition duration-300 group-hover:scale-105 ${
            isContracted ? 'grayscale opacity-70' : ''
          }`}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />

        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
            <span className="text-[10px] font-extrabold text-white bg-slate-900/95 px-2.5 py-0.5 rounded-full border border-white/25">
              {t.contracted}
            </span>
          </div>
        )}

        <span className="absolute top-1.5 left-1.5 bg-slate-900/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm">
          {listing.neighborhood?.split(' ')[0] || listing.city}
        </span>

        {photos.length > 1 && (
          <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
            <Images size={10} /> {photos.length}
          </span>
        )}

        {walkBadge && (
          <span className="absolute bottom-1 left-1 bg-teal-900/90 text-teal-200 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
            🚇 {walkBadge}
          </span>
        )}

        <div className="absolute top-1 right-1 flex items-center gap-1">
          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleCompare(listing.id) }}
              title={t.compare}
              className={`p-1.5 rounded-full shadow text-[10px] font-bold flex items-center active:scale-90 transition ${
                isCompared
                  ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-200'
                  : 'bg-white/95 text-slate-700 hover:bg-white'
              }`}
            >
              <Scale size={11} />
            </button>
          )}
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleWishlist(listing.id) }}
              title={t.saved}
              className={`p-1.5 rounded-full bg-white/95 hover:bg-white shadow active:scale-90 transition ${
                isWishlisted ? 'ring-2 ring-rose-300' : ''
              }`}
            >
              <Heart
                size={11}
                className={isWishlisted ? 'fill-rose-500 text-rose-500 scale-110 transition-transform' : 'text-slate-600'}
              />
            </button>
          )}
        </div>
      </div>

      {/* Right Zigbang + OneThree Proptech Summary */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        {/* Line 1: Expat Trust Ribbon + Title */}
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
              <ShieldCheck size={9} /> {t.verified}
            </span>
            {hasArc && (
              <span className="text-[9px] font-extrabold bg-teal-50 text-teal-800 border border-teal-200 px-1.5 py-0.5 rounded">
                {t.arcReady}
              </span>
            )}
            {hasEnglish && (
              <span className="text-[9px] font-bold bg-sky-50 text-sky-700 border border-sky-200 px-1.5 py-0.5 rounded">
                {t.enSupport}
              </span>
            )}
            {listing.isUserCreated && (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded">
                <Sparkles size={9} /> NEW
              </span>
            )}
          </div>
          <h3 className="text-xs font-extrabold text-slate-900 truncate" title={listing.title}>
            {listing.title}
          </h3>
        </div>

        {/* Line 2: Zigbang-Style Price + Live USD */}
        <div className="flex items-baseline justify-between gap-2 pt-0.5">
          <span className="text-sm font-black text-teal-900 truncate">
            {listing.transaction_type || t.dealWolse} {deposit} / {monthlyRent}
            <span className="text-xs font-bold text-slate-600">{t.manUnit}</span>
          </span>
          <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
            ~${toUsd(totalMonthly)}/mo
          </span>
        </div>

        {/* Line 3: Spec Strip + Total Monthly Fixed Cost */}
        <div className="flex items-center justify-between text-[11px] text-slate-600 gap-1">
          <span className="truncate font-semibold flex items-center gap-1">
            <Building2 size={10} className="text-slate-400 shrink-0" />
            {listing.roomCount || listing.property_type || t.roomOne} · {listing.area_m2 || 23}m²({pyeong}평) · {listing.floor || '3층'}
          </span>
          <span className="font-extrabold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] shrink-0">
            {t.totalMonthly} {totalMonthly}{t.manUnit}
          </span>
        </div>

        {/* Line 4: Subway / Hub + Short-term or Full Option Pill */}
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <span className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
            <MapPin size={11} className="text-teal-600 shrink-0" />
            <span className="truncate">{listing.subway || listing.neighborhood || listing.city}</span>
          </span>
          {isShortTerm && (
            <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded shrink-0">
              {t.dealShort}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
