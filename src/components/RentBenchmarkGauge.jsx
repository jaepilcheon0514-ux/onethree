import React from 'react'
import { Gauge, TrendingUp, TrendingDown } from 'lucide-react'
const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380)



export default function RentBenchmarkGauge({ listing }) {
  if (!listing) return null

  const city = (listing.city || '').replace('시', '').replace('군', '') || '전체'

  const districtName = (listing.district || listing.neighborhood || '주변') + (city.includes('서울') ? '' : '시')

  // regionName: 도시명 또는 구명 (예: "대구 서구", "서울 강남")
  const regionName = districtName.replace(/동 | 로 | 가|^서울/g, '').trim() || '전국 평균'

  // 지역별 평균 시세 데이터 (KOREA_DISTRICTS 기준)
  const marketData = {
    regionName: '전국 평균',
    avgRent: 45, // 만원 기준 (2026 년 기준 중가 기준점)
    avgDeposit: 380
  }

  // 지역 키워드로 평균 시세 매핑 (동적 데이터 로딩)
  const districtKey = city.includes('서울') ? 'seoul-hongdae' : 
                      city === '인천' || city.includes('송도') ? 'incheon-sendoo' :
                      city === '경기' ? 'suwon-yeongtong' :
                      city === '부산' && (districtName.includes('해운대') || districtName.includes('서면')) ? 'busan-haundae' :
                      city === '대구' && districtName.includes('서구') ? 'daegu-seo-gu' :
                      city === '대구' && districtName.includes('북구') ? 'daegu-buk-gu' :
                      city === '대구' && districtName.includes('중구') ? 'daegu-jung-gu' :
                      city === '대전' ? 'daejeon-yuseong' :
                      city === '제주' ? 'jeju-yeondong' : 'seoul-hongdae'

  const regionConfig = {
    '전국': { avgRent: 45, avgDeposit: 380 },
    '강남': { avgRent: 70, avgDeposit: 400 },
    '이태원': { avgRent: 60, avgDeposit: 350 },
    '성수동': { avgRent: 65, avgDeposit: 320 },
    '홍대/연남': { avgRent: 55, avgDeposit: 280 },
    '송도국제도시': { avgRent: 50, avgDeposit: 450 },
    '영통': { avgRent: 52, avgDeposit: 380 },
    '해운대': { avgRent: 58, avgDeposit: 400 },
    '서면': { avgRent: 55, avgDeposit: 360 },
    '대구 (원대·비산)': { avgRent: 40, avgDeposit: 300 },
    '대구 (경북대)': { avgRent: 45, avgDeposit: 320 },
    '대구 (반월당)': { avgRent: 50, avgDeposit: 380 },
    '유성구': { avgRent: 42, avgDeposit: 280 },
    '연동': { avgRent: 48, avgDeposit: 350 }
  }

  const config = regionConfig[regionName] || regionConfig['전국']

  const currentRent = Number(listing.monthly_rent || 0)
  
  const rentDiff = currentRent - config.avgRent
  
  const isCheaper = rentDiff <= 0
  
  // 게이지 바: 평균을 기준으로 현재 가격이 어디에 위치하는지 (현재 < 평균 = 왼쪽, 현재 > 평균 = 오른쪽)
  const maxScale = Math.max(config.avgRent * 1.6, 80)
  const gaugeWidth = `${Math.min(100, Math.max(5, Math.round((currentRent / maxScale) * 100)))}%`
  
  // 게이지 색상: 현재 가격이 평균보다 낮으면 teal (우대), 높으면 amber/rose
  const barColorClass = isCheaper ? 'bg-teal-600' : 'bg-amber-500'
  const indicatorLabel = isCheaper ? <TrendingUp size={12} className="text-teal-800" /> : <TrendingDown size={12} className="text-amber-700" />
  const labelText = isCheaper 
    ? `↓ ${config.avgRent}만원 기준 ${rentDiff > 0 ? Math.abs(rentDiff) : -Math.round(rentDiff)}만원 절약`
    : `↑ ${config.avgRent}만원 기준 +${Math.round(rentDiff)}만원`
  
  // 문구: 월세 절약 또는 추가 비용 표시 (만약 현재 가격이 평균보다 낮으면 우대, 높으면 비쌈)
  const savings = isCheaper ? Math.abs(rentDiff * 10000) : null
  const extraCost = !isCheaper ? rentDiff * 10000 : null

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
        <span className="text-slate-700">
          동네 평균 시세 비교 기준: {config.regionName} 평균 {config.avgDeposit}/{config.avgRent}만원
        </span>
        <span className={isCheaper ? 'text-teal-700' : 'text-amber-600'}>
          이 매물 {currentRent}만원{rentDiff !== 0 && (isCheaper ? ` (${toUsd(config.avgRent - currentRent)}$ 절약)` : ` (+${toUsd(rentDiff)}$)`)}`
        </span>
      </div>

      {/* 게이지 바 컨테이너 */}
      <div className="relative w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        {/* 최저가 ~ 평균시세 영역 (회색) */}
        <div 
          className="absolute left-0 top-0 h-full bg-slate-300/60 transition-all duration-500" 
          style={{ width: `${(config.avgDeposit / maxScale) * 100}%` }} 
        />
        
        {/* 평균 시세 ~ 최고가 영역 (적색 계열) */}
        <div 
          className="absolute top-0 left-[25%] h-full bg-rose-300/60 transition-all duration-500"
          style={{ width: `${(maxScale - config.avgDeposit) / maxScale * 100}%` }} 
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