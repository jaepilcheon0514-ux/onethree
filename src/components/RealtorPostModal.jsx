import React, { useState } from 'react'
import { X, Upload, Sparkles, Building2, Check, Search, Loader2, ImagePlus, Trash2 } from 'lucide-react'
import { uploadListingImage, createCloudListing } from '../lib/supabase'

const PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop'
]

const CITY_COORDS = {
  '서울': { lat: 37.5665, lng: 126.9780 }, '인천': { lat: 37.4563, lng: 126.7052 },
  '경기': { lat: 37.2636, lng: 127.0286 }, '부산': { lat: 35.1796, lng: 129.0756 },
  '대구': { lat: 35.8714, lng: 128.6014 }, '대전': { lat: 36.3504, lng: 127.3845 },
  '광주': { lat: 35.1595, lng: 126.8526 }, '제주': { lat: 33.4996, lng: 126.5312 }
}

const TAG_OPTIONS = ['English-Speaking Agent', 'ARC 전입신고', 'Full Option', 'Short-Term', '무보증/단기']

function compressImageFallback(file, maxWidth = 1000) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => resolve(ev.target.result)
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  })
}

const MULTI_TRANSLATIONS = {
  en: (base, sub, addr) => `[Verified Expat Listing] ${base} Conveniently located near ${sub}. ARC address registration supported.${addr ? ` Located at ${addr}.` : ''}`,
  vn: (base, sub, addr) => `[Bất động sản Đảm bảo] ${base} Gần ga ${sub}. Hỗ trợ đăng ký cư trú ARC.${addr ? ` Địa chỉ: ${addr}.` : ''}`,
  th: (base, sub, addr) => `[ห้องพักรับรอง] ${base} ใกล้สถานี ${sub} รองรับการลงทะเบียน ARC.${addr ? ` ที่อยู่: ${addr}.` : ''}`,
  cn: (base, sub, addr) => `[认证涉外房源] ${base} 靠近 ${sub} 地铁站。支持 ARC 外国人居住登记。${addr ? ` 地址：${addr}。` : ''}`,
  uz: (base, sub, addr) => `[Tasdiqlangan xonadon] ${base} ${sub} yaqinida. ARC ro'yxatdan o'tish qo'llab-quvvatlanadi.${addr ? ` Manzil: ${addr}.` : ''}`
}

export default function RealtorPostModal({ isOpen, onClose, onAddListing, agentInfo }) {
  const [f, setF] = useState({
    title: '', city: '서울', neighborhood: '마포구 연남동', subway: '홍대입구역 도보 4분',
    transType: '월세', roomType: '원룸', deposit: '1000', rent: '65', fee: '10',
    areaM2: '23.5', tags: ['English-Speaking Agent', 'ARC 전입신고'],
    descKr: '채광이 매우 좋고 보안이 철저한 풀옵션 매물입니다.', descEn: '', descVn: '', descTh: '', descCn: '', descUz: ''
  })
  const [photos, setPhotos] = useState([])
  const [engAddr, setEngAddr] = useState('')
  const [addrLoading, setAddrLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [vipCode, setVipCode] = useState('')
  const [isVip, setIsVip] = useState(false)

  if (!isOpen) return null

  const handleVipVerify = () => {
    const code = vipCode.trim().toUpperCase()
    if (code === 'VIP2026' || code === 'ONETHREE2026') {
      setIsVip(true)
      alert('✓ VIP 인증 완료! 최대 20장 사진 업로드 권한이 활성화되었습니다.')
    } else {
      alert('유효하지 않은 인증코드입니다. (VIP2026 또는 ONETHREE2026)')
    }
  }

  const handleAddressLookup = async () => {
    if (!f.neighborhood.trim()) return
    setAddrLoading(true)
    try {
      const q = encodeURIComponent(`${f.city} ${f.neighborhood}`)
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${q}&accept-language=en`, {
        headers: { 'User-Agent': 'OneThree-Real Estate/1.0' }
      })
      const data = await res.json()
      if (data && data.length > 0) {
        setEngAddr(data[0].display_name)
      } else {
        setEngAddr(`${f.neighborhood}, ${f.city}, South Korea`)
      }
    } catch {
      setEngAddr(`${f.neighborhood}, ${f.city}, South Korea`)
    } finally {
      setAddrLoading(false)
    }
  }

  const handleTranslateAll = () => {
    const base = f.descKr.trim() || 'Clean and sunny full-option room.'
    const addr = engAddr || ''
    setF({
      ...f,
      descEn: MULTI_TRANSLATIONS.en(base, f.subway, addr),
      descVn: MULTI_TRANSLATIONS.vn(base, f.subway, addr),
      descTh: MULTI_TRANSLATIONS.th(base, f.subway, addr),
      descCn: MULTI_TRANSLATIONS.cn(base, f.subway, addr),
      descUz: MULTI_TRANSLATIONS.uz(base, f.subway, addr)
    })
  }

  const toggleTag = (t) => {
    setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] })
  }

  const handleFiles = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return

    const maxLimit = isVip ? 20 : 8
    const added = selectedFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: URL.createObjectURL(file),
      file,
      isSample: false
    }))

    setPhotos((prev) => {
      const onlyReal = prev.filter((p) => !p.isSample)
      const combined = [...onlyReal, ...added]
      if (combined.length > maxLimit) {
        alert(`일반 계정은 최대 8장까지 업로드 가능합니다. (VIP 인증 시 최대 20장)`)
      }
      return combined.slice(0, maxLimit)
    })
    e.target.value = ''
  }

  const handleFillSamples = () => {
    setPhotos(
      PRESET_IMAGES.map((url, idx) => ({
        id: `sample-${idx}`,
        url,
        file: null,
        isSample: true
      }))
    )
  }

  const removePhoto = (id) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const setAsCover = (idx) => {
    if (idx === 0) return
    setPhotos((prev) => {
      const copy = [...prev]
      const [picked] = copy.splice(idx, 1)
      return [picked, ...copy]
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (photos.length === 0) {
      alert('최소 1장 이상의 방 사진을 업로드하거나 우측의 [샘플 사진 채우기]를 눌러주세요.')
      return
    }

    setSubmitting(true)
    try {
      const uploadedUrls = await Promise.all(
        photos.map(async (item) => {
          if (!item.file) return item.url
          const publicUrl = await uploadListingImage(item.file)
          if (publicUrl) return publicUrl
          return item.url
        })
      )

      const validUrls = uploadedUrls.filter(Boolean)
      const storedImageField = validUrls.length === 1 ? validUrls[0] : JSON.stringify(validUrls)

      const coords = CITY_COORDS[f.city] || { lat: 37.5665, lng: 126.9780 }
      const propMap = { '원룸': 'Studio', '투룸': 'Apartment', '오피스텔': 'Officetel', '아파트': 'Apartment' }
      const autoEn = f.descEn.trim() || `${f.descKr} (${engAddr || f.neighborhood}, near ${f.subway})`

      const created = await createCloudListing({
        title: f.title.trim(),
        city: f.city,
        district: `${f.city} ${f.neighborhood}`,
        neighborhood: engAddr ? `${f.neighborhood} (${engAddr})` : f.neighborhood,
        subway: f.subway,
        property_type: propMap[f.roomType] || 'Studio',
        transaction_type: f.transType,
        room_count: f.roomType,
        deposit: Number(f.deposit) || 0,
        monthly_rent: Number(f.rent) || 0,
        maintenance_fee: Number(f.fee) || 0,
        area_m2: Number(f.areaM2) || 23.0,
        lat: coords.lat + (Math.random() - 0.5) * 0.03,
        lng: coords.lng + (Math.random() - 0.5) * 0.03,
        tags: f.tags,
        description_kr: f.descKr,
        description_en: autoEn,
        description_vn: f.descVn,
        description_th: f.descTh,
        description_cn: f.descCn,
        description_uz: f.descUz,
        image_url: storedImageField,
        agent_id: agentInfo?.id || 'realtor_one',
        agent_name: agentInfo?.name || `공인중개사 (${agentInfo?.id || 'OneThree'})`
      })

      if (onAddListing) onAddListing(created)
      setPhotos([])
      onClose()
    } catch (err) {
      alert(`매물 등록 중 오류가 발생했습니다: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl my-6 border overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="bg-teal-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-amber-400" />
            <h2 className="font-bold text-base">공인중개사 클라우드 매물 등록</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full text-slate-200"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 max-h-[82vh] overflow-y-auto space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">매물 제목 *</label>
            <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="예: [단독] 홍대입구 도보 4분 풀옵션 원룸" className="w-full p-2.5 border rounded-lg focus:ring-1 focus:ring-teal-600 outline-none" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">도시/지역</label>
              <select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className="w-full p-2 border rounded-lg">
                {Object.keys(CITY_COORDS).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">도로명 / 동 상세위치</label>
              <div className="flex gap-1.5">
                <input value={f.neighborhood} onChange={(e) => setF({ ...f, neighborhood: e.target.value })} placeholder="예: 마포구 연남로 75" className="flex-1 p-2 border rounded-lg" />
                <button type="button" onClick={handleAddressLookup} disabled={addrLoading} className="px-2.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold flex items-center gap-1 whitespace-nowrap">
                  <Search size={12} /> {addrLoading ? '조회중...' : '영문주소 변환'}
                </button>
              </div>
              {engAddr && <p className="text-[11px] text-teal-700 font-semibold mt-1">EN: {engAddr}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">지하철역</label>
              <input value={f.subway} onChange={(e) => setF({ ...f, subway: e.target.value })} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">거래유형</label>
              <select value={f.transType} onChange={(e) => setF({ ...f, transType: e.target.value })} className="w-full p-2 border rounded-lg">
                {['월세', '전세', '단기임대'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">방 구조</label>
              <select value={f.roomType} onChange={(e) => setF({ ...f, roomType: e.target.value })} className="w-full p-2 border rounded-lg">
                {['원룸', '투룸', '오피스텔', '아파트'].map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">보증금(만원)</label>
              <input type="number" value={f.deposit} onChange={(e) => setF({ ...f, deposit: e.target.value })} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">월세 / 관리비</label>
              <div className="flex gap-1">
                <input type="number" value={f.rent} onChange={(e) => setF({ ...f, rent: e.target.value })} className="w-1/2 p-2 border rounded-lg" title="월세" />
                <input type="number" value={f.fee} onChange={(e) => setF({ ...f, fee: e.target.value })} className="w-1/2 p-2 border rounded-lg" title="관리비" />
              </div>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                전용 {f.areaM2}m² (<span className="text-teal-700">{(Number(f.areaM2 || 0) / 3.3058).toFixed(1)}평</span>)
              </label>
              <input type="number" step="0.1" value={f.areaM2} onChange={(e) => setF({ ...f, areaM2: e.target.value })} className="w-full p-2 border rounded-lg" />
            </div>
          </div>

          {/* 다중 사진 업로드 & 개별 관리 영역 */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700">
                방 사진 업로드 ({photos.length}/8장) · <span className="text-slate-500 font-normal">클릭 시 대표사진 지정</span>
              </label>
              <div className="flex items-center gap-1.5">
                {photos.length > 0 && (
                  <button type="button" onClick={() => setPhotos([])} className="text-[11px] text-rose-600 hover:underline font-semibold">
                    전체 비우기
                  </button>
                )}
                <button type="button" onClick={handleFillSamples} className="text-[11px] bg-white hover:bg-slate-100 text-slate-700 px-2 py-1 rounded border font-semibold">
                  샘플 사진 채우기
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="h-20 rounded-lg border-2 border-dashed border-teal-500/60 bg-white hover:bg-teal-50/50 flex flex-col items-center justify-center cursor-pointer text-teal-800 transition">
                <ImagePlus size={18} />
                <span className="text-[11px] font-bold mt-1">사진 추가</span>
                <span className="text-[9px] text-slate-400">여러 장 선택 가능</span>
                <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
              </label>

              {photos.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => setAsCover(idx)}
                  title="클릭하여 대표사진으로 설정"
                  className={`relative h-20 rounded-lg overflow-hidden border-2 cursor-pointer group ${idx === 0 ? 'border-teal-600 ring-2 ring-teal-200' : 'border-slate-200'}`}
                >
                  <img src={p.url} alt="" className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 bg-teal-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      대표
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removePhoto(p.id) }}
                    className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white p-1 rounded-full transition"
                    title="사진 삭제"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">외국인 친화 태그</label>
            <div className="flex flex-wrap gap-1.5">
              {TAG_OPTIONS.map((tag) => (
                <button type="button" key={tag} onClick={() => toggleTag(tag)} className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${f.tags.includes(tag) ? 'bg-teal-700 text-white border-teal-700' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                  {f.tags.includes(tag) && <Check size={12} />}{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700">매물 설명 (한국어 & 영문 자동 번역)</label>
              <button type="button" onClick={handleTranslateAll} className="text-teal-700 font-bold flex items-center gap-1 text-[11px] bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                <Sparkles size={12} /> AI 한·영 자동 번역
              </button>
            </div>
            <textarea rows={2} value={f.descKr} onChange={(e) => setF({ ...f, descKr: e.target.value })} placeholder="한국어 설명" className="w-full p-2 border rounded-lg" />
            <textarea rows={2} value={f.descEn} onChange={(e) => setF({ ...f, descEn: e.target.value })} placeholder="영문 번역 결과 (수정 가능)" className="w-full p-2 border rounded-lg bg-slate-50" />
          </div>

          <button type="submit" disabled={submitting} className="w-full py-3 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-bold rounded-lg shadow-md transition text-sm flex items-center justify-center gap-2">
            {submitting && <Loader2 size={16} className="animate-spin" />}
            {submitting ? `사진 ${photos.length}장 업로드 및 저장 중...` : `클라우드 등록 완료 (${photos.length}장)`}
          </button>
        </form>
      </div>
    </div>
  )
}