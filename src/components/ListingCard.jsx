import React from 'react'
import { MapPin, Bed } from 'lucide-react'

export default function ListingCard({ listing, onSelect }) {
  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380);
  const rawTags = Array.isArray(listing.expat_tags)
    ? listing.expat_tags.join(', ')
    : String(listing.expat_tags || '');

  return (
    <div className="bg-white rounded-xl border hover:shadow-md transition overflow-hidden flex flex-col">
      {/* 이미지 */}
      <div className="relative h-48 w-full bg-slate-200 overflow-hidden">
        <img 
          src={listing.image_url || listing.images?.[0] || `https://picsum.photos/seed/${listing.id}/600/400`} 
          alt={listing.title}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'; }}
        />
        <div className="absolute top-2 left-2 bg-teal-700/90 text-white px-2 py-1 rounded text-xs font-semibold backdrop-blur">
          {listing.neighborhood}
        </div>
      </div>

      {/* 정보 */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <h3 className="font-bold text-slate-800 truncate line-clamp-2" title={listing.title}>
          {listing.title}
        </h3>

        {/* 가격 */}
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg">
          <span className="text-teal-800 font-extrabold text-lg">
            {listing.deposit}/{listing.monthly_rent}만원
          </span>
          <span className="text-xs text-slate-400 ml-auto">
            (~${toUsd(listing.deposit)}/보증금 · ~${toUsd(listing.monthly_rent)}/월세)
          </span>
        </div>

        {/* 면적 및 위치 */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <div className="px-2 py-1 bg-slate-100 rounded border border-slate-200">
            {listing.area_m2 || '—'}m² · {(Number(listing.area_m2 || 0) / 3.3058).toFixed(1)}평
          </div>
          <div className="px-2 py-1 bg-slate-100 rounded border border-slate-200 flex items-center gap-1">
            <MapPin size={12} /> {listing.subway || '위치 정보 없음'}
          </div>
          <div className="px-2 py-1 bg-slate-100 rounded border border-slate-200">
            {listing.property_type || listing.roomCount || '—'}
          </div>
        </div>

        {/* 상태 태그 */}
        {(listing.expat_tags || listing.status) && (
          <div className="flex flex-wrap gap-1 pt-1">
            {['English', 'ARC', 'Short-Term', 'Full Option']
              .filter(tag => rawTags.includes(tag))
              .map(tag => (
                <span
                  key={tag}
                  className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded border border-teal-100"
                >
                  {tag.replace('-', ' ')}
                </span>
              ))}
          </div>
        )}

        {/* 상세 설명 (선택적) */}
        {listing.description_en && (
          <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed pt-1">
            {listing.description_en}
          </p>
        )}

        {/* 상세보기 버튼 */}
        <button 
          onClick={() => (onSelect ? onSelect(listing) : alert(`${listing.title}\n보증금:${listing.deposit}만원 / 월세:${listing.monthly_rent}만원\n면적:${listing.area_m2}m²`))}
          className="btn-primary mt-auto w-full text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 h-[36px] flex items-center justify-center rounded-lg transition-colors"
        >
          상세 보기
        </button>
      </div>
    </div>
  );
}