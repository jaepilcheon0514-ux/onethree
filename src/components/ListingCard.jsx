import React from 'react'
import { MapPin, TrendingUp, Coffee, Bed, Home } from 'lucide-react'

export default function ListingCard({ listing }) {
  const { id, title, address, district, price, area, image, roomCount, bathType } = listing
  
  return (
    <div className="card-shadow w-full cursor-pointer hover:shadow-lg transition-shadow duration-300">
      {/* 이미지 */}
      <div className="relative h-56 w-full bg-slate-200 overflow-hidden">
        <img 
          src={image || 'https://via.placeholder.com/400x300?text=House+Image'} 
          alt={title}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.style.display = 'none' }}
        />
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-medium text-primary flex items-center gap-1">
          <Home size={14} /> {district}
        </div>
      </div>
      
      {/* 정보 */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-slate-800 truncate" title={title}>{title}</h3>
        <p className="text-sm text-slate-500 flex items-center gap-1 truncate">
          <MapPin size={14} /> {address}
        </p>
        
        {/* 가격 */}
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-primary">{price}</span>
          <span className="text-xs text-slate-400">(약 ${Math.round(parseFloat(price.replace(/,/g, '')) / 1300)}/월)</span>
        </div>
        
        {/* 면적 */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
            {area?.m2 || '—'} m²
            {area?.pyeong && `(${area.pyeong} 평)`}
          </span>
          <span className="bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
            <Bed size={14} /> 방 {roomCount || '—'}
          </span>
          <span className="bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
            <Coffee size={14} /> 화장실 {bathType || '—'}
          </span>
        </div>
        
        {/* 상태 및 설명 */}
        {(listing.status || listing.explanation) && (
          <div className="mt-2 space-y-1">
            {listing.status && (
              <p className={`text-xs px-2 py-1 rounded ${
                listing.status === 'contracted' 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-yellow-50 text-yellow-700'
              }`}>
                {listing.status === 'contracted' ? '거래완료' : '단기임대'}
              </p>
            )}
            {listing.explanation && (
              <p className="text-xs text-slate-500 leading-relaxed">{listing.explanation}</p>
            )}
          </div>
        )}
        
        {/* 버튼 */}
        <button className="btn-primary w-full">상세 보기</button>
      </div>
    </div>
  )
}