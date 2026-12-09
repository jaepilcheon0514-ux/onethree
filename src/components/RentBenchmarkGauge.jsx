import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)

const REGION_CONFIG = {
  '전국': { regionName: '전국 평균', avgRent: 45, avgDeposit: 380 },
  '홍대': { regionName: '홍대·연남', avgRent: 55, avgDeposit: 280 },
  '이태원': { regionName: '이태원·용산', avgRent: 60, avgDeposit: 350 },
  '강남': { regionName: '강남·역삼', avgRent: 75, avgDeposit: 450 },
  '성수': { regionName: '성수동', avgRent: 65, avgDeposit: 320 },
  '송도': { regionName: '인천 송도', avgRent: 50, avgDeposit: 450 },
  '영통': { regionName: '수원 영통', avgRent: 52, avgDeposit: 380 },
  '해운대': { regionName: '부산 해운대', avgRent: 58, avgDeposit: 400 },
  '서면': { regionName: '부산 서면', avgRent: 55, avgDeposit: 360 },
  '서구': { regionName: '대구 서구', avgRent: 38, avgDeposit: 280 },
  '경북대': { regionName: '대구 북구(경북대)', avgRent: 42, avgDeposit: 300 },
  '계명대': { regionName: '대구 달서구(계명대)', avgRent: 44, avgDeposit: 320 },
  '반월당': { regionName: '대구 중구(반월당)', avgRent: 50, avgDeposit: 380 },
  '유성': { regionName: '대전 유성구', avgRent: 42, avgDeposit: 280 },
  '제주': { regionName: '제주 연동', avgRent: 48, avgDeposit: 350 }
}

function matchRegionConfig(listing, market) {
  if (market && Number(market.avgRent) > 0 && market.source !== 'loading') {
    return {
      regionName: market.regionName || listing?.district || listing?.city || '주변 지역',
      avgRent: Number(market.avgRent),
      avgDeposit: Number(market.avgDeposit || 350)
    }
  }
  const haystack = `${listing?.city || ''} ${listing?.district || ''} ${listing?.neighborhood || ''} ${listing?.subway || ''}`
  const matchedKey = Object.keys(REGION_CONFIG).find((key) => key !== '전국' && haystack.includes(key))
  return REGION_CONFIG[matchedKey || '전국']
}

export default function RentBenchmarkGauge({ listing, market }) {
  if (!listing) return null

  const config = matchRegionConfig(listing, market)
  const currentRent = Number(listing.monthly_rent || 0)
  const rentDiff = currentRent - config.avgRent
  const isCheaper = rentDiff <= 0

  const maxScale = Math.max(config.avgRent * 1.8, currentRent * 1.15, 90)
  const currentPct = Math.min(96, Math.max(6, Math.round((currentRent / maxScale) * 100)))
  const avgPct = Math.min(90, Math.max(15, Math.round((config.avgRent / maxScale) * 100)))

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
        <span className="text-slate-700">
          동네 평균 시세 비교: {config.regionName} 평균 {config.avgDeposit}/{config.avgRent}만원
        </span>
        <span className={`inline-flex items-center gap-1 ${isCheaper ? 'text-teal-700' : 'text-amber-600'}`}>
          {isCheaper ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
          이 매물 {currentRent}만원
          {rentDiff !== 0 && (
            isCheaper
              ? ` (${Math.abs(rentDiff)}만원 / ~$${toUsd(Math.abs(rentDiff))} 절약)`
              : ` (+${rentDiff}만원 / +$${toUsd(rentDiff)})`
          )}
        </span>
      </div>

      <div className="relative w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <div
          className="absolute left-0 top-0 h-full bg-slate-200/80 transition-all duration-500"
          style={{ width: `${avgPct}%` }}
        />
        <div
          className={`absolute top-0 left-0 h-full rounded-full shadow-sm transition-all duration-500 ${
            isCheaper ? 'bg-teal-600/85' : 'bg-amber-500/85'
          }`}
          style={{ width: `${currentPct}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-slate-700 z-10"
          style={{ left: `${avgPct}%` }}
          title={`지역 평균 ${config.avgRent}만원`}
        />
      </div>

      <div className="flex justify-between text-[11px] text-slate-400">
        <span>저렴함</span>
        <span className="font-bold text-slate-600">평균 {config.avgRent}만 · 현재 {currentRent}만</span>
        <span>높음</span>
      </div>

      {isCheaper && currentRent > 0 ? (
        <p className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200 inline-block">
          ✓ 동네 평균보다 월 {Math.abs(rentDiff)}만원 (~${toUsd(Math.abs(rentDiff))}) 저렴해요!
        </p>
      ) : (
        <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded border border-amber-200 inline-block">
          주변 평균 대비 +{Math.abs(rentDiff)}만원 수준 (신축·역세권·풀옵션 여부 확인 권장)
        </p>
      )}
    </div>
  )
}
