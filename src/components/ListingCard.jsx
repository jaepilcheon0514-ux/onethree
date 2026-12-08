import React from 'react'
import { MapPin, Heart, Images, Scale, Building2 } from 'lucide-react'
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
  onHover,
  selecting,
  onExpatGuideClick
}) {
  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)
  const rawTags = Array.isArray(listing.tags || listing.expat_tags)
    ? (listing.tags || listing.expat_tags).join(', ')
    : String(listing.expat_tags || listing.tags || '')

  const photos = Array.isArray(listing.images) && listing.images.length > 0
    ? listing.images
    : parseListingImages(listing.image_url)
  const coverUrl = photos[0] || FALLBACK_IMG
  const isContracted = listing.status === 'contracted'

  // 월세 + 관리비 총액 강조 (굵게)
  const totalMonthlyRent = Number(listing.monthly_rent || 0) + Number(listing.maintenance_fee || 0)

  return (
    <div
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
      className={`bg-white rounded-xl border transition overflow-hidden flex flex-col relative group shadow-sm ${
        isHighlighted ? 'ring-2 ring-rose-500 border-rose-400 shadow-lg' : 'hover:border-teal-300 hover:shadow-md border-slate-200'
      }`}
      onClick={() => onSelect && onSelect(listing)}
    >
      <div className="relative h-48 w-full bg-slate-200 overflow-hidden cursor-pointer group/image">
        <img
          src={coverUrl}
          alt={listing.title}
          className={`w-full h-full object-cover transition duration-500 ease-in-out group-hover/image:scale-105 ${isContracted ? 'grayscale opacity-70' : ''}`}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />
        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
            <span className="bg-slate-900 text-white text-xs font-extrabold px-3 py-1.5 rounded-full border border-white/30 shadow backdrop-blur-sm">
              거래완료 (Contracted)
            </span>
          </div>
        )}
        <div className="absolute top-2 left-2 bg-slate-900/85 text-white px-2.5 py-1 rounded-md text-[11px] font-bold backdrop-blur shadow-sm">
          {listing.neighborhood || listing.city}
        </div>
        {photos.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/75 text-white px-2.5 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1 backdrop-blur">
            <Images size={12} /> {photos.length}장
          </div>
        )}

        <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
          {onToggleCompare && (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleCompare(listing.id) }}
              title="방 비교하기 담기"
              className={`px-2 py-1 rounded-full text-[10px] font-extrabold shadow-md flex items-center gap-1 transition-all ${
                isCompared ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300' : 'bg-white/90 hover:bg-white text-slate-700 hover:shadow'
              }`}
            >
              <Scale size={11} /> {isCompared ? '비교중' : '비교'}
            </button>
          )}
          {onToggleWishlist && (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleWishlist(listing.id) }}
              className="p-1.5 rounded-full bg-white/90 hover:bg-white shadow-md transition-all hover:scale-105"
              title="찜하기"
            >
              <Heart size={14} className={isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'} />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1">
          <h3 className="font-extrabold text-slate-900 text-sm truncate" title={listing.title}>
            {listing.title}
          </h3>
        </div>

        <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl shadow-sm border border-slate-100">
          <div className="flex flex-col">
            <span className="text-teal-900 font-extrabold text-lg leading-none">
              {listing.deposit} / {listing.monthly_rent}만원
            </span>
            <span className="text-[12px] text-slate-500 font-bold leading-none ml-1.5">
              (실제 월 납부액 {totalMonthlyRent}만)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-black text-xl text-teal-900 leading-none">
              ~${toUsd(totalMonthlyRent)}/mo
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-slate-600">
          <span className="px-2 py-1 bg-slate-100 rounded-lg border border-slate-200 font-semibold flex items-center gap-1">
            {listing.roomCount || listing.property_type || '원룸'} · {listing.area_m2 || 23}m² <span>({(Number(listing.area_m2 || 23) / 3.3058).toFixed(1)}평)</span>
          </span>
          <span className="px-2 py-1 bg-slate-100 rounded-lg border border-slate-200 flex items-center gap-1">
            <Building2 size={12} /> {listing.floor || '3층/5층'}
          </span>
          <span className="px-2 py-1 bg-slate-100 rounded-lg border border-slate-200 flex items-center gap-1">
            <MapPin size={12} /> {listing.subway || '역세권'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {['English', 'ARC', 'Short-Term', 'Full Option']
            .filter((tag) => rawTags.includes(tag))
            .map((tag) => (
              <span key={tag} className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded border border-teal-100 font-semibold">
                {tag.replace('-', ' ')}
              </span>
            ))}
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); if (onSelect) onSelect(listing) }}
          className="mt-auto w-full text-xs font-extrabold bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white py-2 rounded-lg transition flex items-center justify-center gap-1 shadow-sm"
        >
          상세보기 →
        </button>

      </div>
    </div>
  )
}