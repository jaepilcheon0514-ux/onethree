import React, { useState } from 'react'
import { X, Upload, Sparkles, Building2, Check } from 'lucide-react'

const PRESET_IMAGES = [
  { label: '원룸', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=700&auto=format&fit=crop' },
  { label: '오피스텔', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=700&auto=format&fit=crop' },
  { label: '모던룸', url: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=700&auto=format&fit=crop' },
  { label: '투룸', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=700&auto=format&fit=crop' }
]

const CITY_COORDS = {
  '서울': { lat: 37.5665, lng: 126.9780 }, '인천': { lat: 37.4563, lng: 126.7052 },
  '경기': { lat: 37.2636, lng: 127.0286 }, '부산': { lat: 35.1796, lng: 129.0756 },
  '대구': { lat: 35.8714, lng: 128.6014 }, '대전': { lat: 36.3504, lng: 127.3845 },
  '광주': { lat: 35.1595, lng: 126.8526 }, '제주': { lat: 33.4996, lng: 126.5312 }
}

export default function RealtorPostModal({ isOpen, onClose, onAddListing, agentInfo }) {
  const [f, setF] = useState({
    title: '', city: '서울', neighborhood: '마포구 연남동', subway: '홍대입구역 도보 4분',
    transType: '월세', roomType: '원룸', deposit: '1000', rent: '65', fee: '10',
    areaM2: '23.5', tags: ['English-Speaking Agent', 'ARC 전입신고'],
    descKr: '채광이 매우 좋고 보안이 철저한 풀옵션 매물입니다.', descEn: '',
    imageUrl: PRESET_IMAGES[0].url
  })

  if (!isOpen) return null

  const handleTranslate = () => {
    let en = f.descKr.replace(/채광이 매우 좋고/g, 'Very bright').replace(/보안이 철저한/g, 'secure')
    if (en === f.descKr) en = `Cozy ${f.roomType} in ${f.city} near ${f.subway}. Deposit ${f.deposit}0k KRW / Rent ${f.rent}0k KRW.`
    else en = `${en}. Convenient location near ${f.subway}.`
    setF({ ...f, descEn: en })
  }

  const toggleTag = (t) => {
    setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter(x => x !== t) : [...f.tags, t] })
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => setF({ ...f, imageUrl: ev.target.result })
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return alert('매물 제목을 입력해주세요.')
    const coords = CITY_COORDS[f.city] || { lat: 37.5665, lng: 126.9780 }
    const newListing = {
      id: `agent-${Date.now()}`, title: f.title, city: f.city,
      district: `${f.city} ${f.neighborhood}`, neighborhood: f.neighborhood, subway: f.subway,
      transaction_type: f.transType, roomCount: f.roomType, property_type: f.roomType,
      deposit: Number(f.deposit) || 0, monthly_rent: Number(f.rent) || 0, maintenance_fee: Number(f.fee) || 0,
      area_m2: Number(f.areaM2) || 0,
      location_coords: { lat: coords.lat + (Math.random() - 0.5) * 0.02, lng: coords.lng + (Math.random() - 0.5) * 0.02 },
      tags: f.tags, expat_tags: f.tags, image_url: f.imageUrl,
      description_kr: f.descKr, description_en: f.descEn || `Modern ${f.roomType} in ${f.city}.`,
      agentName: agentInfo?.name || '공인중개사 김원쓰리', hasEnglish: f.tags.includes('English-Speaking Agent'),
      isUserCreated: true
    }
    const saved = JSON.parse(localStorage.getItem('onethree_shared_listings') || '[]')
    localStorage.setItem('onethree_shared_listings', JSON.stringify([newListing, ...saved]))
    if (onAddListing) onAddListing(newListing)
    alert('🎉 매물이 성공적으로 등록되어 전국 리스트와 지도에 공용 반영되었습니다!')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl my-6 border overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="bg-teal-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={20} className="text-teal-300" />
            <h2 className="font-bold text-base">공인중개사 매물 등록 (Post Listing)</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full text-slate-200"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 max-h-[80vh] overflow-y-auto space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">매물 제목 *</label>
            <input required value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="예: [단독] 홍대입구 도보 4분 풀옵션 테라스 원룸" className="w-full p-2.5 border rounded-lg focus:ring-1 focus:ring-teal-600 outline-none" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">도시/지역</label>
              <select value={f.city} onChange={e => setF({ ...f, city: e.target.value })} className="w-full p-2 border rounded-lg">
                {['서울', '인천', '경기', '부산', '대구', '대전', '광주', '제주'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">동 / 상세위치</label>
              <input value={f.neighborhood} onChange={e => setF({ ...f, neighborhood: e.target.value })} placeholder="예: 마포구 연남동" className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">지하철역</label>
              <input value={f.subway} onChange={e => setF({ ...f, subway: e.target.value })} placeholder="예: 홍대입구역 도보 4분" className="w-full p-2 border rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">거래유형</label>
              <select value={f.transType} onChange={e => setF({ ...f, transType: e.target.value })} className="w-full p-2 border rounded-lg">
                <option value="월세">월세</option><option value="전세">전세</option><option value="단기임대">단기임대</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">방 구조</label>
              <select value={f.roomType} onChange={e => setF({ ...f, roomType: e.target.value })} className="w-full p-2 border rounded-lg">
                <option value="원룸">원룸</option><option value="투룸">투룸</option><option value="오피스텔">오피스텔</option><option value="아파트">아파트</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">보증금(만원)</label>
              <input type="number" value={f.deposit} onChange={e => setF({ ...f, deposit: e.target.value })} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">월세/관리비</label>
              <div className="flex gap-1">
                <input type="number" value={f.rent} onChange={e => setF({ ...f, rent: e.target.value })} className="w-1/2 p-2 border rounded-lg" title="월세" />
                <input type="number" value={f.fee} onChange={e => setF({ ...f, fee: e.target.value })} className="w-1/2 p-2 border rounded-lg" title="관리비" />
              </div>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              전용면적: {f.areaM2}m² → <span className="text-teal-700 font-bold">{(Number(f.areaM2 || 0) / 3.3058).toFixed(1)}평</span>
            </label>
            <input type="number" step="0.1" value={f.areaM2} onChange={e => setF({ ...f, areaM2: e.target.value })} className="w-full p-2 border rounded-lg" />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">인테리어 사진 (프리셋 선택 또는 로컬 파일 업로드)</label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {PRESET_IMAGES.map((img, i) => (
                <button type="button" key={i} onClick={() => setF({ ...f, imageUrl: img.url })} className={`relative h-14 rounded-lg overflow-hidden border-2 transition ${f.imageUrl === img.url ? 'border-teal-600 ring-2 ring-teal-200' : 'border-transparent opacity-75'}`}>
                  <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] py-0.5 text-center">{img.label}</span>
                </button>
              ))}
            </div>
            <label className="flex items-center justify-center gap-1.5 p-2 bg-slate-50 border border-dashed rounded-lg cursor-pointer hover:bg-slate-100 text-slate-600">
              <Upload size={14} /><span>직접 사진 파일 첨부</span>
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">외국인 친화 태그</label>
            <div className="flex flex-wrap gap-1.5">
              {['English-Speaking Agent', 'ARC 전입신고', '단기임대', '풀옵션'].map(tag => (
                <button type="button" key={tag} onClick={() => toggleTag(tag)} className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1 transition ${f.tags.includes(tag) ? 'bg-teal-700 text-white border-teal-700' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>{f.tags.includes(tag) && <Check size={12} />}{tag}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700">매물 설명 (한국어 & AI 자동 영문 번역)</label>
              <button type="button" onClick={handleTranslate} className="text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 text-[11px] bg-teal-50 px-2 py-0.5 rounded border border-teal-200"><Sparkles size={12} /> AI 한·영 자동 번역</button>
            </div>
            <textarea rows={2} value={f.descKr} onChange={e => setF({ ...f, descKr: e.target.value })} placeholder="한국어 설명" className="w-full p-2 border rounded-lg" />
            <textarea rows={2} value={f.descEn} onChange={e => setF({ ...f, descEn: e.target.value })} placeholder="AI 영문 번역 결과 (수정 가능)" className="w-full p-2 border rounded-lg bg-slate-50" />
          </div>
          <button type="submit" className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg shadow-md transition text-sm">🚀 매물 공용 등록 완료 (전국 사용자에게 즉시 공개)</button>
        </form>
      </div>
    </div>
  )
}