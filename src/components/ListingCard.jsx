import React from 'react'
import { MapPin, Heart, Images, Scale, ShieldCheck } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'
import { getT, translateListing } from '../lib/i18n'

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
  const localized = translateListing(listing, lang)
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

  const hasArc = rawTags.toLowerCase().includes('arc') || rawTags.includes('전입')
  const hasEnglish = rawTags.toLowerCase().includes('english')

  return (
    <div
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
      onClick={() => onSelect && onSelect(listing)}
      className={`bg-white rounded-xl border transition-all p-3 flex gap-3.5 cursor-pointer group ${
        isHighlighted
          ? 'ring-2 ring-rose-500 border-rose-400 shadow-md bg-rose-50/15'
          : 'border-slate-200/90 hover:border-teal-500 hover:shadow-sm'
      }`}
    >
      {/* Clean Left Thumbnail */}
      <div className="relative w-28 h-24 sm:w-32 sm:h-28 shrink-0 rounded-xl overflow-hidden bg-slate-100">
        <img
          src={coverUrl}
          alt={localized.displayTitle || listing.title || 'Listing'}
          className={`w-full h-full object-cover transition duration-300 group-hover:scale-105 ${
            isContracted ? 'grayscale opacity-70' : ''
          }`}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />

        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/55 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white bg-slate-900/90 px-2.5 py-0.5 rounded-full">
              {t.contracted}
            </span>
          </div>
        )}

        {photos.length > 1 && (
          <span className="absolute bottom-1.5 right-1.5 bg-black/65 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 backdrop-blur-sm">
            <Images size={10} /> {photos.length}
          </span>
        )}

        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleCompare(listing.id) }}
              title={t.compare}
              className={`p-1.5 rounded-full shadow-sm active:scale-90 transition ${
                isCompared
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/90 text-slate-600 hover:bg-white hover:text-slate-900'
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
              className="p-1.5 rounded-full bg-white/90 hover:bg-white shadow-sm active:scale-90 transition"
            >
              <Heart
                size={11}
                className={isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}
              />
            </button>
          )}
        </div>
      </div>

      {/* Clean 4-Line Translated Hierarchy */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[15px] font-black text-slate-900 tracking-tight truncate">
            {localized.displayDeal || listing.transaction_type || t.dealWolse} {deposit}/{monthlyRent}
            <span className="text-xs font-bold text-slate-500 ml-0.5">{t.manUnit}</span>
          </span>
          <span className="text-[11px] font-extrabold text-teal-700 shrink-0">
            ~${toUsd(totalMonthly)}/mo
          </span>
        </div>

        <h3 className="text-[13px] font-bold text-slate-800 truncate" title={localized.displayTitle || listing.title}>
          {localized.displayTitle || listing.title}
        </h3>

        <p className="text-[11px] text-slate-500 font-medium truncate">
          {localized.displayRoom || listing.roomCount || t.roomOne} · {listing.area_m2 || 23}m²({pyeong}평) · {localized.displayFloor || listing.floor || '3층'} · {maintenanceFee}{t.manUnit}
        </p>

        <div className="flex items-center justify-between gap-2 min-w-0 pt-0.5">
          <span className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
            <MapPin size={11} className="text-teal-600 shrink-0" />
            <span className="truncate">{localized.displaySubway || localized.displayNeighborhood || listing.city}</span>
          </span>

          <div className="flex items-center gap-1 shrink-0">
            {hasArc && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                <ShieldCheck size={10} /> ARC
              </span>
            )}
            {hasEnglish && (
              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                EN
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
