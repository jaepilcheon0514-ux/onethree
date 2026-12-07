import React from 'react'
import { MapPin, Heart, Images } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'

export default function ListingCard({ listing, onSelect, isWishlisted, onToggleWishlist }) {
  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)
  const rawTags = Array.isArray(listing.tags || listing.expat_tags)
    ? (listing.tags || listing.expat_tags).join(', ')
    : String(listing.expat_tags || listing.tags || '')

  const photos = Array.isArray(listing.images) && listing.images.length > 0
    ? listing.images
    : parseListingImages(listing.image_url)
  const coverUrl = photos[0] || FALLBACK_IMG
  const isContracted = listing.status === 'contracted'

  return (
    <div className="bg-white rounded-xl border hover:shadow-md transition overflow-hidden flex flex-col relative group">
      <div className="relative h-44 w-full bg-slate-200 overflow-hidden cursor-pointer" onClick={() => onSelect && onSelect(listing)}>
        <img
          src={coverUrl}
          alt={listing.title}
          className={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${isContracted ? 'grayscale opacity-70' : ''}`}
          onError={(e) => { e.target.src = FALLBACK_IMG }}
        />
        {isContracted && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
            <span className="bg-slate-900 text-white text-xs font-extrabold px-3 py-1.5 rounded-full border border-white/30 shadow">
              거래완료 (Contracted)
            </span>
          </div>
        )}
        <div className="absolute top-2 left-2 bg-slate-900/80 text-white px-2 py-0.5 rounded text-[11px] font-semibold backdrop-blur">
          {listing.neighborhood || listing.city}
        </div>
        {photos.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/75 text-white px-2 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1">
            <Images size={12} /> {photos.length}장
          </div>
        )}
        {onToggleWishlist && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleWishlist(listing.id) }}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 hover:bg-white shadow"
          >
            <Heart size={15} className={isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'} />
          </button>
        )}
      </div>

      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col">
        <h3 className="font-bold text-slate-800 text-sm truncate" title={listing.title}>
          {listing.title}
        </h3>

        <div className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg">
          <span className="text-teal-900 font-extrabold text-base">
            {listing.deposit}/{listing.monthly_rent}만원
          </span>
          <span className="text-[11px] text-slate-500">
            (~${toUsd(listing.deposit)} / ~${toUsd(listing.monthly_rent)})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
          <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
            {listing.area_m2 || '—'}m² · {(Number(listing.area_m2 || 0) / 3.3058).toFixed(1)}평
          </span>
          <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-200 flex items-center gap-1">
            <MapPin size={11} /> {listing.subway || '역세권'}
          </span>
          <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
            {listing.roomCount || listing.property_type || '원룸'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {['English', 'ARC', 'Short-Term', 'Full Option']
            .filter((tag) => rawTags.includes(tag))
            .map((tag) => (
              <span key={tag} className="text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded border border-teal-100 font-medium">
                {tag.replace('-', ' ')}
              </span>
            ))}
        </div>

        <button
          onClick={() => onSelect && onSelect(listing)}
          className="mt-auto w-full text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white py-2 rounded-lg transition"
        >
          상세 보기 (View Listing)
        </button>
      </div>
    </div>
  )
}