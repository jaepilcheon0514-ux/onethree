import React, { useState } from 'react'
import { X, Globe, Home, MapPin } from 'lucide-react'

export default function ListingModal({ listing, onClose }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [lang, setLang] = useState('KR')
  const USD_RATE = 1380

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8" onClick={(e) => e.stopPropagation()}>

        {/* 이미지 섹션 */}
        <div className="relative h-64 bg-slate-900">
          <img src={`https://picsum.photos/seed/${listing?.id || currentImageIndex}/800/500`} alt="Interior" className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'; }} />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {[...Array(5)].map((_, idx) => (
                <button key={idx} onClick={() => setCurrentImageIndex(idx)} className={`flex-shrink-0 w-16 h-12 rounded border-2 transition overflow-hidden ${currentImageIndex === idx ? 'border-teal-400' : 'border-white/30'}`}><img src={`https://picsum.photos/seed/${listing?.id || idx}/100/100`} className="w-full h-full object-cover" onError={(e) => { e.target.src = `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=100&idx=${idx}`; }} /></button>
              ))}
            </div>
          </div>
        </div>
        <button onClick={onClose} className="absolute top-3 right-3 bg-white/90 hover:bg-white text-slate-800 p-2 rounded-full shadow"><X size={18} /></button>
      </div>

      {/* 본문 섹션 */}
      <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">

        {/* 제목 및 위치 */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b">
          <h2 className="text-xl font-bold text-teal-800 flex items-center gap-2"><Home size={22}/> {listing?.title || '매물'}</h2>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1"><MapPin size={14}/> {listing?.neighborhood} · {listing?.subway || '위치 정보 없음'}</p>
        </div>

        {/* 가격 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-teal-50 p-3 rounded-lg border border-teal-200">
            <p className="text-xs text-slate-600 mb-1">보증금 / 월세</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-teal-800">{listing?.deposit}</span>
              <span className="text-lg text-slate-600">/{listing?.monthly_rent} 만원</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">~${Math.round((listing?.deposit * 10000) / USD_RATE)} · ~${Math.round((listing?.monthly_rent * 10000) / USD_RATE)}</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <p className="text-xs text-slate-600 mb-1">관리비</p>
            <span className="text-lg font-semibold text-slate-700">{listing?.maintenance_fee || '-'}</span>
            <p className="text-xs text-slate-500 mt-0.5">~${Math.round((listing?.maintenance_fee || 0) * 10000 / USD_RATE)}</p>
          </div>
        </div>

        {/* 태그 */}
        <div className="flex flex-wrap gap-1 mb-6">
          {(listing?.tags || []).map((tag, idx) => (
            <span key={idx} className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full border border-teal-100">{Array.isArray(tag) ? tag.join(' ') : tag}</span>
          ))}
        </div>

        {/* 소개 */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-2">{lang === 'KR' ? '소개' : 'About'}</h3>
          <p className="text-slate-800">{listing?.description_kr || listing?.title || '이름 없는 매물'}</p>
        </div>

        {/* 시세 비교 차트 */}
        <div className="bg-slate-50 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-2">{lang === 'KR' ? '주변 시세 비교 (월세)' : 'Neighborhood Price Comparison'}</h3>
          <div className="flex items-end gap-6 h-12 border-b border-slate-300 pb-4">
            <div className="flex flex-col items-center gap-1 w-1/3">
              <div className="w-full bg-slate-300 rounded-t h-[60%] relative overflow-hidden"><div className="absolute inset-x-0 bottom-0 bg-blue-300/70 h-[60%]"></div></div>
              <span className="text-xs text-slate-500">지역 평균<br/>50 만원</span>
            </div>
            <div className="flex flex-col items-center gap-1 w-1/3">
              <div className="w-full bg-teal-600 rounded-t h-[70%] relative overflow-hidden"><div className="absolute inset-x-0 bottom-0 bg-teal-400/90 h-[70%]"></div></div>
              <span className="text-sm font-bold text-teal-700">{listing?.monthly_rent} 만원</span>
            </div>
          </div>
        </div>

        {/* 에이전트 정보 */}
        <div className="grid grid-cols-2 gap-4">
          <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2"><Globe size={16}/> Real Estate Agent</h3>
          <div className="bg-blue-50 p-3 rounded border border-transparent text-slate-800">
            <p className="text-xs text-slate-600 mb-1">공인중개사</p>
            <div className="flex items-center justify-between">
              <span className="font-medium">{listing?.agentName || '김중개사'}</span>
              {listing?.hasEnglish ? (
                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100">English-Speaking</span>
              ) : (
                <span className="text-xs font-semibold text-slate-600">한국어 전문</span>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
