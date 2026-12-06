import React, { useState } from 'react'
import { X, Globe, BookOpen, Home } from 'lucide-react'

export default function PropertyModal({ listing, onClose }) {
  const [translatedText, setTranslatedText] = useState(null)
  const [explainedText, setExplainedText] = useState(null)
  const [loading, setLoading] = useState(false)
  
  async function handleTranslate() {
    if (!listing?.descriptionKR) return
    setLoading(true)
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: listing.descriptionKR })
      })
      const data = await res.json()
      setTranslatedText(data?.translatedText || '')
    } catch (err) {
      console.error('번역 에러:', err)
    } finally {
      setLoading(false)
    }
  }
  
  async function handleExplain() {
    if (!listing?.descriptionKR) return
    setLoading(true)
    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: listing.descriptionKR })
      })
      const data = await res.json()
      setExplainedText(data?.explained || '')
    } catch (err) {
      console.error('해설 에러:', err)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Home size={24} /> {listing?.title || '매물 정보'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* 내용 */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-xs text-slate-500">주소</p>
              <p className="font-medium">{listing?.address || '—'}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-xs text-slate-500">보증금 / 월세</p>
              <p className="font-medium">{listing?.price || '—'}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-xs text-slate-500">면적</p>
              <p className="font-medium">
                {listing?.area?.m2} m²
                {listing?.area?.pyeong && ` (${listing.area.pyeong} 평)`}
              </p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-xs text-slate-500">방 / 화장실</p>
              <p className="font-medium">{listing?.roomCount || 0} / {listing?.bathType}</p>
            </div>
          </div>
          
          {/* 설명 텍스트 */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <BookOpen size={16} /> 매물 설명
            </h3>
            
            {loading ? (
              <p className="text-slate-400 text-sm animate-pulse">AI 처리 중...</p>
            ) : listing?.descriptionKR ? (
              <>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                  <p className="text-xs font-medium text-yellow-800 mb-1">한국어 원문</p>
                  <p className="text-sm">{listing.descriptionKR}</p>
                </div>
                
                {translatedText && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
                    <p className="text-xs font-medium text-blue-800 mb-1 flex items-center gap-1">
                      <Globe size={14} /> 영어 번역
                    </p>
                    <p className="text-sm">{translatedText}</p>
                  </div>
                )}
                
                {explainedText && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-xs font-medium text-green-800 mb-1 flex items-center gap-1">
                      <Globe size={14} /> 용어 해설
                    </p>
                    <p className="text-sm">{explainedText}</p>
                  </div>
                )}
                
                {!translatedText && !explainedText && (
                  <p className="text-sm text-slate-600">{listing.descriptionKR}</p>
                )}
              </>
            ) : (
              <p className="text-slate-500">설명이 입력되지 않았습니다.</p>
            )}
          </div>
          
          {/* AI 버튼 */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleTranslate}
              disabled={loading || !listing.descriptionKR}
              className="px-4 py-2 bg-teal-700 text-white rounded hover:bg-teal-800 transition font-semibold text-xs inline-flex items-center gap-1"
            >
              {loading ? '번역 중...' : '영어 번역하기'}
            </button>
            <button
              onClick={handleExplain}
              disabled={loading || !listing.descriptionKR}
              className="px-4 py-2 bg-rose-600 text-white rounded hover:bg-rose-700 transition font-semibold text-xs inline-flex items-center gap-1"
            >
              {loading ? '처리 중...' : '용어 해설하기'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}