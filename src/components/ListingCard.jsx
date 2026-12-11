import React from 'react'
import { MapPin, Heart, Images, Scale, ShieldCheck } from 'lucide-react'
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

  const matchedTags = ['English', 'ARC', 'Short-Term', 'Full Option']
    .filter((tag) => rawTags.toLowerCase().includes(tag.toLowerCase()))
    .slice(0, 3)

  return (
    <div
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
      onClick={() => onSelect && onSelect(listing)}
      className={`bg-white rounded-xl border transition p-2.5 flex gap-3 cursor-pointer relative group ${
        isHighlighted
          ? 'ring-2 ring-rose-500 border-rose-400 shadow-md bg-rose-50/20'
          : 'border-slate-200 hover:border-teal-400 hover:shadow-sm'
      }`}
    >
      {/* Left Thumbnail (w-32 h-28) */}
      <div className="relative w-32 h-28 shrink-0 rounded-lg overflow-hidden bg-slate-200">
        <img
          src={coverUrl}
          alt={listing.title || 'Listing'}
          className={`w-full h-full object-cover transition duration-300 group-hover:scale-105 ${isContracted ? 'grayscale opacity-70' : ''}`}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />

        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/55 flex items-center justify-center">
            <span className="text-[10px] font-extrabold text-white bg-slate-900/90 px-2 py-0.5 rounded-full">
              {t.contracted}
            </span>
          </div>
        )}

        {photos.length > 1 && (
          <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
            <Images size={10} /> {photos.length}
          </span>
        )}

        {walkBadge && (
          <span className="absolute bottom-1 left-1 bg-teal-900/85 text-teal-200 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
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
                isCompared ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-200' : 'bg-white/95 text-slate-700 hover:bg-white'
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
              <Heart size={11} className={isWishlisted ? 'fill-rose-500 text-rose-500 scale-110 transition-transform' : 'text-slate-600'} />
            </button>
          )}
        </div>
      </div>

      {/* Right 4-Line Compact Summary */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        {/* Line 1: Verified Badge + Title */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">
            <ShieldCheck size={10} /> {t.verified}
          </span>
          <h3 className="text-xs font-extrabold text-slate-900 truncate" title={listing.title}>
            {listing.title}
          </h3>
        </div>

        {/* Line 2: Deposit / Rent (만원 + ~$USD) */}
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-black text-teal-900 truncate">
            {listing.transaction_type || t.dealWolse} {deposit} / {monthlyRent}{t.manUnit}
          </span>
          <span className="text-[11px] font-extrabold text-teal-700 shrink-0">
            ~${toUsd(totalMonthly)}/mo
          </span>
        </div>

        {/* Line 3: Area (m²/평) + Total Monthly Cost */}
        <div className="flex items-center justify-between text-[11px] text-slate-600 gap-1">
          <span className="truncate font-semibold">
            {listing.roomCount || listing.property_type || t.roomOne} · {listing.area_m2 || 23}m²({pyeong}평) · {listing.floor || '3층'}
          </span>
          <span className="font-bold text-slate-800 shrink-0">
            {t.totalMonthly} {totalMonthly}{t.manUnit}
          </span>
        </div>

        {/* Line 4: Subway / University + Expat Tags */}
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <span className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
            <MapPin size={11} className="text-teal-600 shrink-0" />
            <span className="truncate">{listing.subway || listing.neighborhood || listing.city}</span>
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {matchedTags.map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-bold bg-teal-50 text-teal-700 border border-teal-100 px-1.5 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
