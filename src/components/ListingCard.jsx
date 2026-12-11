import React, { useState } from 'react'
import { MapPin, Heart, Images, Scale, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'

export default function ListingCard({
  listing,
  onSelect,
  isWishlisted,
  onToggleWishlist,
  isCompared,
  onToggleCompare,
  isHighlighted,
  onHover
}) {
  const [photoIdx, setPhotoIdx] = useState(0)

  if (!listing) return null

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
  const safePhotos = photos.length > 0 ? photos : [FALLBACK_IMG]
  const coverUrl = safePhotos[photoIdx % safePhotos.length] || FALLBACK_IMG
  const isContracted = listing.status === 'contracted'

  const deposit = Number(listing.deposit || 0)
  const monthlyRent = Number(listing.monthly_rent || 0)
  const maintenanceFee = Number(listing.maintenance_fee || 0)
  const transType = listing.transaction_type || '월세'
  const isJeonse = transType.includes('전세')
  const totalMonthly = monthlyRent + maintenanceFee
  const pyeong = (Number(listing.area_m2 || 23) / 3.3058).toFixed(1)

  const matchedTags = ['English', 'ARC', 'Short-Term', 'Full Option']
    .filter((tag) => rawTags.toLowerCase().includes(tag.toLowerCase()))
    .slice(0, 3)

  const handlePrevPhoto = (e) => {
    e.stopPropagation()
    setPhotoIdx((prev) => (prev - 1 + safePhotos.length) % safePhotos.length)
  }

  const handleNextPhoto = (e) => {
    e.stopPropagation()
    setPhotoIdx((prev) => (prev + 1) % safePhotos.length)
  }

  const cardClassName = `group bg-white rounded-xl border transition-all duration-200 p-2.5 flex gap-3 cursor-pointer relative ${
    isHighlighted
      ? 'ring-2 ring-rose-500 border-rose-400 shadow-md bg-rose-50/20'
      : 'border-slate-200 hover:border-teal-500 hover:shadow-md'
  }`

  const coverClassName = `w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
    isContracted ? 'grayscale opacity-70' : ''
  }`

  return (
    <div
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
      onClick={() => onSelect && onSelect(listing)}
      className={cardClassName}
    >
      {/* Left Thumbnail */}
      <div className="relative w-32 sm:w-36 h-28 shrink-0 rounded-lg overflow-hidden bg-slate-100 select-none">
        <img
          src={coverUrl}
          alt={listing.title || '매물 사진'}
          className={coverClassName}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />

        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center">
            <span className="text-[10px] font-extrabold text-white bg-slate-950/85 px-2 py-0.5 rounded-full border border-slate-700">
              거래완료
            </span>
          </div>
        )}

        {safePhotos.length > 1 && !isContracted && (
          <div className="absolute inset-x-1 top-1/2 -translate-y-1/2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handlePrevPhoto}
              className="p-1 rounded-full bg-black/60 hover:bg-black/80 text-white shadow"
              title="이전 사진"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              className="p-1 rounded-full bg-black/60 hover:bg-black/80 text-white shadow"
              title="다음 사진"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        )}

        {safePhotos.length > 1 && (
          <span className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-[2px] text-white text-[9.5px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
            <Images size={9.5} /> {photoIdx + 1}/{safePhotos.length}
          </span>
        )}

        <div className="absolute top-1 right-1 flex items-center gap-1 z-10">
          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleCompare(listing.id) }}
              title="방 비교하기"
              className={`p-1.5 rounded-full shadow text-[10px] font-bold flex items-center transition ${
                isCompared
                  ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-500 scale-105'
                  : 'bg-white/90 text-slate-700 hover:bg-white hover:text-slate-900'
              }`}
            >
              <Scale size={11} />
            </button>
          )}
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleWishlist(listing.id) }}
              title="찜하기"
              className={`p-1.5 rounded-full bg-white/90 hover:bg-white shadow transition ${
                isWishlisted ? 'text-rose-500 scale-105' : 'text-slate-600 hover:text-rose-500'
              }`}
            >
              <Heart size={11} className={isWishlisted ? 'fill-rose-500 text-rose-500' : ''} />
            </button>
          )}
        </div>
      </div>

      {/* Right Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">
            <ShieldCheck size={10} /> 안심확인
          </span>
          <h3 className="text-xs font-extrabold text-slate-900 truncate group-hover:text-teal-700 transition-colors" title={listing.title}>
            {listing.title}
          </h3>
        </div>

        <div className="flex items-baseline justify-between gap-1.5">
          <span className="text-sm font-black text-slate-950 truncate">
            {isJeonse ? (
              <span className="text-teal-800">
                전세 {deposit >= 10000 ? `${(deposit / 10000).toFixed(1)}억` : `${deposit.toLocaleString()}만`}
              </span>
            ) : (
              <span>
                <span className="text-teal-700 text-xs font-extrabold mr-1">{transType}</span>
                <span className="text-slate-950">{deposit.toLocaleString()}</span>
                <span className="text-slate-400 font-normal mx-0.5">/</span>
                <span className="text-teal-900">{monthlyRent.toLocaleString()}만</span>
              </span>
            )}
          </span>
          <span className="text-[11px] font-extrabold text-teal-700 shrink-0">
            {isJeonse ? `관리비 ${maintenanceFee}만` : `~$${toUsd(totalMonthly)}/mo`}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-600 gap-1">
          <span className="truncate font-semibold text-slate-700">
            {listing.roomCount || listing.property_type || '원룸'} · {listing.area_m2 || 23}㎡ ({pyeong}평) · {listing.floor || '3층'}
          </span>
          <span className="font-bold text-slate-800 shrink-0">
            {isJeonse ? `월 관리비 ${maintenanceFee}만` : `총 월 ${totalMonthly}만`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <span className="text-[10.5px] text-slate-500 flex items-center gap-1 truncate">
            <MapPin size={11} className="text-teal-600 shrink-0" />
            <span className="truncate">{listing.subway || listing.neighborhood || listing.city}</span>
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {matchedTags.map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-bold bg-teal-50 text-teal-800 border border-teal-200/80 px-1.5 py-0.5 rounded"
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
