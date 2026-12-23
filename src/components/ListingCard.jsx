import React from 'react'
import { MapPin, Heart, Images, Scale, ShieldCheck, Crown, Rocket, Lock, CheckCircle2 } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'
import { getT, translateListing } from '../lib/i18n'
import { formatManInCurrency } from '../lib/freeApis'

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
  lang = 'KR',
  currency = 'KRW',
  rates,
  boostTier = 'none',
  hasVipAccess = false,
  hasActiveEscrow = false
}) {
  if (!listing) return null

  const t = getT(lang)
  const localized = translateListing(listing, lang)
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
  const isSuperTop = boostTier === 'super_top'
  const isFeatured = boostTier === 'featured' || boostTier === 'vip_verified'
  const isVipLocked = Boolean(listing.isVipExclusive && !hasVipAccess)

  const deposit = Number(listing.deposit || 0)
  const monthlyRent = Number(listing.monthly_rent || 0)
  const maintenanceFee = Number(listing.maintenance_fee || 0)
  const totalMonthly = monthlyRent + maintenanceFee
  const pyeong = (Number(listing.area_m2 || 23) / 3.3058).toFixed(1)
  const safetyScore = Number(listing.safetyScore || 93)

  const hasArc = rawTags.toLowerCase().includes('arc') || rawTags.includes('전입')
  const secondaryPrice = currency === 'KRW'
    ? formatManInCurrency(totalMonthly, 'USD', rates) + '/mo'
    : formatManInCurrency(totalMonthly, currency, rates) + '/mo'

  return (
    <div
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
      onClick={() => onSelect && onSelect(listing)}
      className={`relative rounded-2xl border transition-all p-3 flex gap-3.5 cursor-pointer group ${
        isHighlighted
          ? 'ring-2 ring-rose-500 border-rose-400 shadow-lg bg-rose-50/20'
          : isSuperTop
          ? 'bg-gradient-to-br from-amber-50/70 via-white to-white border-amber-300 shadow-md hover:shadow-lg'
          : listing.isVipExclusive
          ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white border-amber-400/50 shadow-md hover:border-amber-300'
          : 'bg-white border-slate-200/90 hover:border-teal-500 hover:shadow-md'
      }`}
    >
      {/* Left Thumbnail */}
      <div className="relative w-28 h-24 sm:w-32 sm:h-28 shrink-0 rounded-xl overflow-hidden bg-slate-100">
        <img
          src={coverUrl}
          alt={localized.displayTitle || listing.title || 'Listing'}
          className={`w-full h-full object-cover transition duration-300 group-hover:scale-105 ${
            isContracted ? 'grayscale opacity-70' : isVipLocked ? 'blur-[2px] scale-105' : ''
          }`}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />

        {/* Top-left Boost / VIP Ribbon */}
        <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
          {isSuperTop && (
            <span className="inline-flex items-center gap-0.5 text-[9px] font-black bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 px-1.5 py-0.5 rounded-md shadow">
              <Crown size={9} /> SUPER TOP
            </span>
          )}
          {!isSuperTop && isFeatured && (
            <span className="inline-flex items-center gap-0.5 text-[9px] font-black bg-emerald-500 text-white px-1.5 py-0.5 rounded-md shadow">
              <Rocket size={9} /> 추천 상위
            </span>
          )}
          {listing.isVipExclusive && (
            <span className="inline-flex items-center gap-0.5 text-[9px] font-black bg-slate-950/90 text-amber-300 border border-amber-400/50 px-1.5 py-0.5 rounded-md">
              {isVipLocked ? <Lock size={9} /> : <Crown size={9} />} VIP 시크릿
            </span>
          )}
        </div>

        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/55 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white bg-slate-900/90 px-2.5 py-0.5 rounded-full">
              {t.contracted}
            </span>
          </div>
        )}

        {hasActiveEscrow && !isContracted && (
          <div className="absolute bottom-1.5 left-1.5 bg-indigo-600/95 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow">
            🔒 에스크로 선점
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

      {/* Right Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className={`text-[15px] font-black tracking-tight truncate ${listing.isVipExclusive && !isSuperTop ? 'text-white' : 'text-slate-900'}`}>
            {localized.displayDeal || listing.transaction_type || t.dealWolse} {deposit}/{monthlyRent}
            <span className={`text-xs font-bold ml-0.5 ${listing.isVipExclusive && !isSuperTop ? 'text-amber-300' : 'text-slate-500'}`}>
              {t.manUnit}
            </span>
          </span>
          <span className={`text-[11px] font-extrabold shrink-0 ${listing.isVipExclusive && !isSuperTop ? 'text-teal-300' : 'text-teal-700'}`}>
            ~{secondaryPrice}
          </span>
        </div>

        <h3
          className={`text-[13px] font-bold truncate ${listing.isVipExclusive && !isSuperTop ? 'text-slate-100' : 'text-slate-800'}`}
          title={localized.displayTitle || listing.title}
        >
          {isVipLocked ? `🔒 [VIP 급매] ${listing.district} 프리미엄 매물` : (localized.displayTitle || listing.title)}
        </h3>

        <p className={`text-[11px] font-medium truncate ${listing.isVipExclusive && !isSuperTop ? 'text-slate-400' : 'text-slate-500'}`}>
          {localized.displayRoom || listing.roomCount || t.roomOne} · {listing.area_m2 || 23}m²({pyeong}평) · {localized.displayFloor || listing.floor || '3층'} · 관리비 {maintenanceFee}{t.manUnit}
        </p>

        <div className="flex items-center justify-between gap-1.5 min-w-0 pt-0.5">
          <span className={`text-[11px] flex items-center gap-1 truncate ${listing.isVipExclusive && !isSuperTop ? 'text-slate-300' : 'text-slate-500'}`}>
            <MapPin size={11} className="text-teal-500 shrink-0" />
            <span className="truncate">{localized.displaySubway || localized.displayNeighborhood || listing.city}</span>
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <span className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
              listing.isVipExclusive && !isSuperTop
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
            }`}>
              <CheckCircle2 size={9} /> 안전 {safetyScore}
            </span>
            {hasArc && (
              <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                listing.isVipExclusive && !isSuperTop
                  ? 'bg-white/10 text-teal-200'
                  : 'bg-teal-50 text-teal-700'
              }`}>
                <ShieldCheck size={10} /> ARC
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
