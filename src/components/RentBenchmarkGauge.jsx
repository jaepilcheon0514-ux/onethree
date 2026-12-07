import React from 'react'

export default function RentBenchmarkGauge({ listing }) {
  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)
  
  // 동네 평균 시세 데이터
  const market = {
    regionName: '강남구 도곡동',
    avgDeposit: 250,      // 보증금 만원 기준
    avgRent: 70           // 월세 만원 기준
  }

  const currentDeposit = Number(listing.deposit || 0)
  const currentRent = Number(listing.monthly_rent || 0)
  
  // 시세 대비 차이 계산 (보증금은 초기 투자 비용이라 비교 제외, 월세 중심)
  const rentDiff = currentRent - market.avgRent
  const isCheaper = rentDiff <= 0
  
  // 게이지 바 위치 계산: 평균 시세를 기준점으로 한 매물 가격 위치 (0~100%)
  const maxScale = Math.max(market.avgRent * 1.6, 80) // 최대 비교 범위
  const gaugeWidth = `${Math.min(100, Math.round((currentRent / maxScale) * 100))}%`

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
        <span className="text-slate-700">
          동네 평균 시세 비교 기준: {market.regionName} 평균 {market.avgDeposit}/{market.avgRent}만원
        </span>
        <span className={isCheaper ? 'text-teal-700' : 'text-amber-600'}>
          이 매물 {currentRent}만원{rentDiff !== 0 && (isCheaper ? ` (${toUsd(market.avgRent - currentRent)}$ 절약)` : ` (+${toUsd(rentDiff)}$)`)}`
        </span>
      </div>

      {/* 게이지 바 컨테이너 */}
      <div className="relative w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        {/* 최저가 ~ 평균시세 영역 (회색) */}
        <div 
          className="absolute left-0 top-0 h-full bg-slate-300/60 transition-all duration-500" 
          style={{ width: `${(market.avgDeposit / maxScale) * 100}%` }} 
        />
        
        {/* 평균 시세 ~ 최고가 영역 (적색 계열) */}
        <div 
          className="absolute top-0 left-[25%] h-full bg-rose-300/60 transition-all duration-500"
          style={{ width: `${(maxScale - market.avgDeposit) / maxScale * 100}%` }} 
        />

        {/* 현재 매물 위치 표시 (teal 색) */}
        <div 
          className="absolute top-0 h-full bg-teal-600/80 rounded-full shadow-md transition-all duration-500"
          style={{ width: gaugeWidth }}
        />
        
        {/* 현재 매물 위치에 흰색 수직선 표시 */}
        <div 
          className="absolute top-0 bottom-0 w-0.5 bg-white/70 shadow-lg transition-all duration-500"
          style={{ left: `${parseFloat(gaugeWidth)}%` }} 
        />
      </div>

      {/* 게이지 하단 레이블 */}
      <div className="flex justify-between text-[11px] text-slate-400">
        <span>저렴함</span>
        <span className="font-bold text-teal-700">현재: {currentRent}만원</span>
        <span>비쌈</span>
      </div>

      {/* 문구 (cheaper/higher) */}
      {isCheaper && currentRent > 0 && (
        <p className="text-[11px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 inline-block">
          ✓ 동네 평균보다 월 {Math.abs(rentDiff)}만원 ({toUsd(Math.abs(rentDiff))} $) 저렴해요!
        </p>
      )}
    </div>
  )
}