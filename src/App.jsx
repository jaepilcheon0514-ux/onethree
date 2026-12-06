import { useState, useEffect } from 'react'
import DaeguMap from './components/DaeguMap'
import ListingCard from './components/ListingCard'
import PropertyModal from './components/PropertyModal'
import RealtorAuthModal from './components/RealtorAuthModal'
import RealtorPostModal from './components/RealtorPostModal'
import { DISTRICTS, MOCK_LISTINGS } from './data/mockListings'
import ListingModal from './components/ListingModal'

function App() {
  const [lang, setLang] = useState('KR') // KR | EN | 中文
  const [listings, setListings] = useState(MOCK_LISTINGS) // 즉시 mock 데이터 사용
  const [selectedDistrict, setSelectedDistrict] = useState('All')
  const [selectedListing, setSelectedListing] = useState(null)

  // 필터링 함수 (지역 기반)
  const filtered = selectedDistrict === 'All' 
    ? listings 
    : listings.filter(l => l.district === selectedDistrict)

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* 헤더 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-extrabold tracking-tight text-teal-800">
            OneThree <span className="font-normal text-slate-500">(원쓰리)</span>
          </h1>
          
          {/* 언어 선택기 */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
            {['KR', 'EN'].map(l => (
              <button 
                key={l} 
                onClick={() => setLang(l)}
                className={`px-3 py-1.5 text-xs font-bold rounded transition ${
                  lang === l ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* 로고 아이콘 */}
          <div className="hidden sm:flex items-center gap-2 text-teal-600">
            🏠🌍
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto flex flex-col lg:flex-row h-[calc(100vh-68px)] overflow-hidden">
        {/* 왼쪽: 필터 + 리스트 (40% desktop) */}
        <aside className="flex-shrink-0 w-full lg:w-[42%] bg-white border-r overflow-y-auto">
          {/* 필터 바 (모바일 스크롤 칩) */}
          <div className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur px-3 py-2 border-b flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
            {DISTRICTS.map(d => (
              <button
                key={d.key}
                onClick={() => setSelectedDistrict(d.key)}
                className={`shrink-0 lg:w-full px-4 py-2 rounded-full text-xs font-bold border transition ${
                  selectedDistrict === d.key 
                    ? 'bg-teal-700 text-white border-teal-700' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'
                }`}
              >
                {lang === 'EN' ? d.en : d.kr}
              </button>
            ))}
          </div>

          {/* 매물 리스트 */}
          <div className="p-3 space-y-3">
            {filtered.map(l => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </aside>

        {/* 오른쪽: 대구 5 개 구 상호작용 지도 */}
        <section className="flex-shrink-0 w-full lg:w-[58%] p-3">
          <DaeguMap 
            listings={filtered} 
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            onSelectListing={setSelectedListing}
            lang={lang}
          />
        </section>
      </main>

      {/* 부동산 공인중개사 로그인 모달 */}
      {selectedListing && <RealtorAuthModal listing={selectedListing} onClose={() => setSelectedListing(null)} />}
      {/* 매물 상세보기 모달 (공인중개사가 아닌 경우) */}
      {!selectedListing?.agentName && selectedListing && <PropertyModal listing={selectedListing} onClose={() => setSelectedListing(null)} />}
      {/* 공인중개사 매물 등록 모달 (업로드 단계 1 → 2 로 전환) */}
      {selectedListing?.agentName && <RealtorPostModal isOpen={!!selectedListing} onClose={() => setSelectedListing(null)} />}
      {/* ListingModal: 이미지 갤러리 + 가격 비교 (공인중개사 리뷰 후) */}
      {selectedListing?.hasReview && <ListingModal listing={selectedListing} onClose={() => setSelectedListing(null)} />}
    </div>
  )
}

export default App

