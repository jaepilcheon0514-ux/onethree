import React, { useState, useEffect } from 'react'
import {
  Building2, PlusCircle, ClipboardList, MessageSquare, CheckCircle2,
  Trash2, RefreshCw, ShieldCheck, Lock, User, KeyRound, Sparkles,
  AlertCircle, Search, Loader2, ImagePlus, Check, ArrowLeft, LogOut, Calendar, Phone, Pencil
} from 'lucide-react'
import {
  uploadListingImage,
  createCloudListing,
  updateCloudListing,
  updateCloudListingStatus,
  deleteCloudListing,
  fetchCloudInquiries,
  updateCloudInquiryStatus,
  parseListingImages
} from '../lib/supabase'
import { translatePhrase } from '../lib/i18n'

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
const ROOM_OPTIONS = ['에어컨', '세탁기', '냉장고', '인덕션', '전자레인지', '침대', 'Wi-Fi', '도어락']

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
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => resolve(ev.target.result)
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  })
}

export default function RealtorPortal({
  agent,
  onLoginSuccess,
  onLogout,
  onBackToTenant,
  cloudListings = [],
  onListingsChanged
}) {
  const [loginForm, setLoginForm] = useState({ id: '', password: '', code: '' })
  const [loginError, setLoginError] = useState('')

  const [activeTab, setActiveTab] = useState('inquiries')
  const [inquiries, setInquiries] = useState([])
  const [loadingInquiries, setLoadingInquiries] = useState(false)

  const [f, setF] = useState({
    title: '', city: '서울', neighborhood: '마포구 연남동', subway: '홍대입구역 도보 4분',
    transType: '월세', roomType: '원룸', deposit: '1000', rent: '65', fee: '10',
    areaM2: '23.5', floor: '3층 / 5층', direction: '남향', moveInDate: '즉시입주 가능',
    elevator: true, parking: false,
    options: ['에어컨', '세탁기', '냉장고', '인덕션', 'Wi-Fi', '도어락'],
    tags: ['English-Speaking Agent', 'ARC 전입신고'],
    descKr: '채광이 매우 좋고 보안이 철저한 풀옵션 매물입니다.',
    descEn: '', descVn: '', descTh: '', descCn: '', descUz: ''
  })
  const [photos, setPhotos] = useState([])
  const [engAddr, setEngAddr] = useState('')
  const [addrLoading, setAddrLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const INITIAL_FORM = {
    title: '', city: '서울', neighborhood: '마포구 연남동', subway: '홍대입구역 도보 4분',
    transType: '월세', roomType: '원룸', deposit: '1000', rent: '65', fee: '10',
    areaM2: '23.5', floor: '3층 / 5층', direction: '남향', moveInDate: '즉시입주 가능',
    elevator: true, parking: false,
    options: ['에어컨', '세탁기', '냉장고', '인덕션', 'Wi-Fi', '도어락'],
    tags: ['English-Speaking Agent', 'ARC 전입신고'],
    descKr: '채광이 매우 좋고 보안이 철저한 풀옵션 매물입니다.',
    descEn: '', descVn: '', descTh: '', descCn: '', descUz: ''
  }

  const loadInquiries = async () => {
    setLoadingInquiries(true)
    const rows = await fetchCloudInquiries()
    setInquiries(rows)
    setLoadingInquiries(false)
  }

  useEffect(() => {
    if (agent) loadInquiries()
  }, [agent])

  if (!agent) {
    const handleFillDemo = () => {
      setLoginForm({ id: 'realtor_one', password: 'password2026!', code: 'ONETHREE2026' })
      setLoginError('')
    }

    const handleLoginSubmit = (e) => {
      e.preventDefault()
      if (!loginForm.id.trim() || !loginForm.password.trim() || !loginForm.code.trim()) {
        setLoginError('아이디, 비밀번호, 인증코드를 모두 입력해주세요.')
        return
      }
      const valid = ['ONETHREE2026', '1234'].includes(loginForm.code.trim().toUpperCase())
      if (!valid) {
        setLoginError('유효하지 않은 공인중개사 인증코드입니다. (힌트: ONETHREE2026 또는 1234)')
        return
      }
      onLoginSuccess({
        id: loginForm.id.trim(),
        name: `공인중개사 (${loginForm.id.trim()})`,
        agency: '원쓰리 글로벌 공인중개사사무소',
        regNo: '11440-2026-00313'
      })
    }

    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-teal-900 text-white p-6 space-y-1">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-teal-800 text-amber-300 px-2.5 py-1 rounded-full">
                <ShieldCheck size={14} /> OneThree Agent Center
              </span>
              <button onClick={onBackToTenant} className="text-xs text-teal-200 hover:text-white flex items-center gap-1">
                <ArrowLeft size={14} /> 세입자 화면으로
              </button>
            </div>
            <h1 className="text-xl font-extrabold pt-2">공인중개사 관리자 로그인</h1>
            <p className="text-xs text-teal-200">매물 등록·상태 관리 및 외국인 세입자 방문 예약을 통합 관리합니다.</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4 text-sm">
            {loginError && (
              <div className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" /> {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">중개사 아이디 (ID)</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={loginForm.id}
                  onChange={(e) => setLoginForm({ ...loginForm, id: e.target.value })}
                  placeholder="realtor_one"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">비밀번호 (Password)</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-600 outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-700">중개사무소 인증코드</label>
                <span className="text-[11px] text-teal-700 font-semibold">테스트 코드: ONETHREE2026 / 1234</span>
              </div>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={loginForm.code}
                  onChange={(e) => setLoginForm({ ...loginForm, code: e.target.value })}
                  placeholder="ONETHREE2026"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm font-mono uppercase focus:ring-2 focus:ring-teal-600 outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleFillDemo}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-200 transition"
            >
              <Sparkles size={14} className="text-teal-700" /> 테스트용 중개사 계정 자동입력
            </button>

            <button
              type="submit"
              className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-extrabold shadow-md transition"
            >
              관리자 페이지 입장하기
            </button>
          </form>
        </div>
      </div>
    )
  }

  const activeCount = cloudListings.filter((l) => l.status !== 'contracted').length
  const contractedCount = cloudListings.filter((l) => l.status === 'contracted').length
  const pendingInquiriesCount = inquiries.filter((i) => i.status === 'pending').length

  const handleToggleListingStatus = async (item) => {
    const nextStatus = item.status === 'contracted' ? 'active' : 'contracted'
    try {
      await updateCloudListingStatus(item.id, nextStatus)
      onListingsChanged()
    } catch (err) {
      alert(`상태 변경 오류: ${err.message}`)
    }
  }

  const handleDeleteListing = async (item) => {
    if (!window.confirm(`'${item.title}' 매물을 클라우드 DB에서 완전히 삭제할까요?`)) return
    try {
      await deleteCloudListing(item.id)
      onListingsChanged()
    } catch (err) {
      alert(`삭제 오류: ${err.message}`)
    }
  }

  const handleToggleInquiryStatus = async (inq) => {
    const next = inq.status === 'pending' ? 'confirmed' : 'pending'
    try {
      await updateCloudInquiryStatus(inq.id, next)
      loadInquiries()
    } catch (err) {
      alert(`예약 상태 변경 오류: ${err.message}`)
    }
  }

  const handleAddressLookup = async () => {
    if (!f.neighborhood.trim()) return
    setAddrLoading(true)
    try {
      const res = await fetch(`/api/address?keyword=${encodeURIComponent(`${f.city} ${f.neighborhood}`)}`)
      const data = await res.json()
      if (data.roadAddr) setEngAddr(data.roadAddr)
    } catch {
      setEngAddr(`${f.neighborhood}, ${f.city}, South Korea`)
    } finally {
      setAddrLoading(false)
    }
  }

  const buildMultiLangDescriptions = (formVal, addrStr) => {
    const base = formVal.descKr.trim() || '채광이 좋고 역세권 접근성이 뛰어난 풀옵션 매물입니다.'
    const subEn = translatePhrase(formVal.subway, 'EN')
    const subVn = translatePhrase(formVal.subway, 'VN')
    const subTh = translatePhrase(formVal.subway, 'TH')
    const subCn = translatePhrase(formVal.subway, 'CN')
    const subUz = translatePhrase(formVal.subway, 'UZ')
    const addrEn = addrStr ? ` (${addrStr})` : ''

    return {
      descEn: formVal.descEn.trim() || `[Verified Expat Listing] Near ${subEn}${addrEn}. Floor: ${translatePhrase(formVal.floor, 'EN')}, Move-in: ${translatePhrase(formVal.moveInDate, 'EN')}. ARC registration supported. (${base})`,
      descVn: formVal.descVn.trim() || `[Phòng xác minh] Gần ${subVn}${addrEn}. Tầng: ${translatePhrase(formVal.floor, 'VN')}, Dọn vào: ${translatePhrase(formVal.moveInDate, 'VN')}. Hỗ trợ đăng ký ARC. (${base})`,
      descTh: formVal.descTh.trim() || `[ห้องพักรับรอง] ใกล้ ${subTh}${addrEn}. ชั้น: ${translatePhrase(formVal.floor, 'TH')}, เข้าอยู่: ${translatePhrase(formVal.moveInDate, 'TH')}. รองรับ ARC. (${base})`,
      descCn: formVal.descCn.trim() || `[认证涉外房源] 靠近 ${subCn}${addrEn}。楼层：${translatePhrase(formVal.floor, 'CN')}，入住：${translatePhrase(formVal.moveInDate, 'CN')}。支持 ARC 登记。（${base}）`,
      descUz: formVal.descUz.trim() || `[Tasdiqlangan uy] ${subUz}${addrEn} yaqinida. Qavat: ${translatePhrase(formVal.floor, 'UZ')}, Koʻchish: ${translatePhrase(formVal.moveInDate, 'UZ')}. ARC qoʻllab-quvvatlanadi. (${base})`
    }
  }

  const handleTranslate = () => {
    const translated = buildMultiLangDescriptions({ ...f, descEn: '', descVn: '', descTh: '', descCn: '', descUz: '' }, engAddr)
    setF({ ...f, ...translated })
  }

  const handleFiles = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return
    const added = selectedFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      file,
      isSample: false
    }))
    setPhotos((prev) => [...prev.filter((p) => !p.isSample), ...added].slice(0, 8))
    e.target.value = ''
  }

  const handleStartEdit = (item) => {
    setEditingId(item.id)
    setF({
      title: item.title || '',
      city: item.city || '서울',
      neighborhood: item.neighborhood || '',
      subway: item.subway || '',
      transType: item.transaction_type || '월세',
      roomType: item.roomCount || '원룸',
      deposit: String(item.deposit ?? 0),
      rent: String(item.monthly_rent ?? 0),
      fee: String(item.maintenance_fee ?? 0),
      areaM2: String(item.area_m2 ?? 23),
      floor: item.floor || '3층 / 5층',
      direction: item.direction || '남향',
      moveInDate: item.moveInDate || '즉시입주 가능',
      elevator: item.elevator !== false,
      parking: Boolean(item.parking),
      options: Array.isArray(item.options) ? item.options : ['에어컨', '세탁기', '냉장고', '인덕션', 'Wi-Fi', '도어락'],
      tags: Array.isArray(item.tags) ? item.tags : ['English-Speaking Agent', 'ARC 전입신고'],
      descKr: item.description_kr || '',
      descEn: item.description_en || '',
      descVn: item.description_vn || '',
      descTh: item.description_th || '',
      descCn: item.description_cn || '',
      descUz: item.description_uz || ''
    })
    const existingImgs = Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : parseListingImages(item.image_url)
    setPhotos(
      existingImgs.map((url, idx) => ({
        id: `existing-${idx}-${Date.now()}`,
        url,
        file: null,
        isSample: false
      }))
    )
    setEngAddr('')
    setActiveTab('post')
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setF(INITIAL_FORM)
    setPhotos([])
    setEngAddr('')
    setActiveTab('listings')
  }

  const handlePostSubmit = async (e) => {
    e.preventDefault()
    if (photos.length === 0) {
      alert('최소 1장 이상의 방 사진을 추가하거나 [샘플 사진 채우기]를 눌러주세요.')
      return
    }
    setSubmitting(true)
    try {
      const uploadedUrls = await Promise.all(
        photos.map(async (item) => {
          if (!item.file) return item.url
          const url = await uploadListingImage(item.file)
          return url || (await compressImageFallback(item.file))
        })
      )
      const validUrls = uploadedUrls.filter(Boolean)
      const coords = CITY_COORDS[f.city] || { lat: 37.5665, lng: 126.9780 }
      const propMap = { '원룸': 'Studio', '투룸': 'Apartment', '오피스텔': 'Officetel', '아파트': 'Apartment' }

      const translatedDescs = buildMultiLangDescriptions(f, engAddr)

      const payload = {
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
        tags: f.tags,
        description_kr: f.descKr,
        description_en: translatedDescs.descEn,
        description_vn: translatedDescs.descVn,
        description_th: translatedDescs.descTh,
        description_cn: translatedDescs.descCn,
        description_uz: translatedDescs.descUz,
        image_url: validUrls.length === 1 ? validUrls[0] : JSON.stringify(validUrls),
        extra_info: {
          floor: f.floor,
          direction: f.direction,
          moveInDate: f.moveInDate,
          elevator: f.elevator,
          parking: f.parking,
          options: f.options
        },
        agent_id: agent.id,
        agent_name: agent.name
      }

      if (editingId) {
        await updateCloudListing(editingId, payload)
        setEditingId(null)
        setF(INITIAL_FORM)
        setPhotos([])
        onListingsChanged()
        setActiveTab('listings')
        alert('매물 정보가 수정되었습니다!')
      } else {
        await createCloudListing({
          ...payload,
          lat: coords.lat + (Math.random() - 0.5) * 0.03,
          lng: coords.lng + (Math.random() - 0.5) * 0.03
        })
        setPhotos([])
        setF(INITIAL_FORM)
        onListingsChanged()
        setActiveTab('listings')
        alert('신규 매물이 클라우드에 등록되었습니다!')
      }
    } catch (err) {
      alert(`매물 ${editingId ? '수정' : '등록'} 오류: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-100 pb-12">
      <div className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-900 text-amber-400 flex items-center justify-center font-extrabold">
              <Building2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900">{agent.agency || '원쓰리 공인중개사사무소'}</h1>
                <span className="text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                  인증완료 · {agent.id}
                </span>
              </div>
              <p className="text-xs text-slate-500">등록번호: {agent.regNo || '11440-2026-00313'} · 외국인 임대차 전문 파트너</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { onListingsChanged(); loadInquiries() }}
              className="px-3 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> 새로고침
            </button>
            <button
              onClick={onBackToTenant}
              className="px-3 py-2 text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg flex items-center gap-1.5"
            >
              <ArrowLeft size={14} /> 세입자 화면 보기
            </button>
            <button
              onClick={onLogout}
              className="px-3 py-2 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg flex items-center gap-1.5"
            >
              <LogOut size={14} /> 로그아웃
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-5 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div onClick={() => setActiveTab('inquiries')} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-teal-500 transition">
            <p className="text-xs font-bold text-slate-500">방문 예약 & 신고 접수함</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">{pendingInquiriesCount}건 <span className="text-xs font-normal text-slate-400">/ 전체 {inquiries.length}</span></p>
          </div>
          <div onClick={() => setActiveTab('listings')} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-teal-500 transition">
            <p className="text-xs font-bold text-slate-500">모집중 매물 (Active)</p>
            <p className="text-2xl font-extrabold text-teal-800 mt-1">{activeCount}건</p>
          </div>
          <div onClick={() => setActiveTab('listings')} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-teal-500 transition">
            <p className="text-xs font-bold text-slate-500">계약 완료 (Contracted)</p>
            <p className="text-2xl font-extrabold text-slate-700 mt-1">{contractedCount}건</p>
          </div>
          <div onClick={() => setActiveTab('post')} className="bg-teal-800 text-white p-4 rounded-xl shadow-sm cursor-pointer hover:bg-teal-900 transition flex flex-col justify-between">
            <p className="text-xs font-bold text-teal-200">빠른 작업</p>
            <p className="text-base font-extrabold flex items-center gap-1.5 mt-1"><PlusCircle size={18} className="text-amber-400" /> + 새 매물 등록하기</p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition ${activeTab === 'inquiries' ? 'bg-teal-800 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-50 border'}`}
          >
            <MessageSquare size={15} /> 상담·방문 예약 & 신고 ({inquiries.length})
          </button>
          <button
            onClick={() => setActiveTab('listings')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition ${activeTab === 'listings' ? 'bg-teal-800 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-50 border'}`}
          >
            <ClipboardList size={15} /> 등록 매물 관리 ({cloudListings.length})
          </button>
          <button
            onClick={() => {
              setEditingId(null)
              setF(INITIAL_FORM)
              setPhotos([])
              setActiveTab('post')
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition ${activeTab === 'post' ? 'bg-teal-800 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-50 border'}`}
          >
            <PlusCircle size={15} /> {editingId ? '매물 수정 중' : '신규 매물 등록'}
          </button>
        </div>

        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-800">외국인 세입자 방문 예약 & 매물 신고 접수함</h2>
              <span className="text-xs text-slate-500">세입자가 상세창에서 예약·신고 시 실시간 접수됩니다</span>
            </div>

            {loadingInquiries ? (
              <div className="p-10 text-center text-sm text-slate-400">내역을 불러오는 중...</div>
            ) : inquiries.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-bold text-slate-600">아직 접수된 상담·방문 예약이 없습니다.</p>
                <p className="text-xs text-slate-400">세입자 화면에서 매물 상세보기를 열고 연락처를 입력하면 이곳에 즉시 표시됩니다.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {inquiries.map((inq) => {
                  const isReport = String(inq.listing_title || '').startsWith('[허위매물')
                  return (
                    <div key={inq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            isReport
                              ? 'bg-rose-100 text-rose-800'
                              : inq.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {isReport ? '허위매물 신고 접수' : inq.status === 'confirmed' ? '예약확정 · 상담완료' : '신규 접수 (확인필요)'}
                          </span>
                          <span className="text-sm font-extrabold text-slate-900">{inq.listing_title}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                          <span className="flex items-center gap-1 font-semibold text-teal-800"><Phone size={13} /> 연락처: {inq.tenant_contact}</span>
                          <span className="flex items-center gap-1"><Calendar size={13} /> 희망일: {inq.preferred_date || '빠른 시일 내'}</span>
                        </div>
                        {inq.message && <p className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">"{inq.message}"</p>}
                      </div>

                      <button
                        onClick={() => handleToggleInquiryStatus(inq)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1.5 transition ${inq.status === 'confirmed' ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'bg-teal-700 text-white hover:bg-teal-800'}`}
                      >
                        <CheckCircle2 size={14} />
                        {inq.status === 'confirmed' ? '대기 상태로 되돌리기' : '처리 완료 표시'}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'listings' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-800">클라우드 등록 매물 관리 ({cloudListings.length}건)</h2>
              <button onClick={() => setActiveTab('post')} className="text-xs font-bold bg-teal-700 text-white px-3 py-1.5 rounded-lg hover:bg-teal-800">
                + 새 매물 올리기
              </button>
            </div>

            {cloudListings.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-bold text-slate-600">등록된 클라우드 매물이 없습니다.</p>
                <button onClick={() => setActiveTab('post')} className="text-xs font-bold text-teal-700 underline">첫 매물 등록하러 가기</button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {cloudListings.map((item) => {
                  const isContracted = item.status === 'contracted'
                  return (
                    <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.image_url || PRESET_IMAGES[0]}
                          alt={item.title}
                          className="w-20 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${isContracted ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-800'}`}>
                              {isContracted ? '거래완료' : '모집중'}
                            </span>
                            <span className="text-xs font-bold text-teal-700">{item.city} · {item.roomCount} · {item.floor}</span>
                          </div>
                          <h3 className={`text-sm font-extrabold ${isContracted ? 'line-through text-slate-400' : 'text-slate-900'}`}>{item.title}</h3>
                          <p className="text-xs text-slate-600 font-semibold">
                            보증금 {item.deposit} / 월세 {item.monthly_rent}만원 · {item.neighborhood}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleStartEdit(item)}
                          className="px-3 py-2 rounded-lg text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 flex items-center gap-1 transition"
                        >
                          <Pencil size={13} /> 수정
                        </button>
                        <button
                          onClick={() => handleToggleListingStatus(item)}
                          className={`px-3 py-2 rounded-lg text-xs font-bold border transition ${isContracted ? 'bg-white text-teal-800 border-teal-300 hover:bg-teal-50' : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'}`}
                        >
                          {isContracted ? '모집중으로 재개' : '거래완료 처리'}
                        </button>
                        <button
                          onClick={() => handleDeleteListing(item)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
                          title="매물 삭제"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'post' && (
          <form onSubmit={handlePostSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4 text-xs max-w-3xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                {editingId ? '등록 매물 정보 수정' : '신규 외국인 친화 매물 등록'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  수정 취소
                </button>
              )}
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">매물 제목 *</label>
              <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="예: [단독] 홍대입구 도보 4분 풀옵션 원룸" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-teal-600" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">도시/지역</label>
                <select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className="w-full p-2.5 border rounded-lg">
                  {Object.keys(CITY_COORDS).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">도로명 / 동 상세위치</label>
                <div className="flex gap-1.5">
                  <input value={f.neighborhood} onChange={(e) => setF({ ...f, neighborhood: e.target.value })} placeholder="예: 마포구 연남로 75" className="flex-1 p-2.5 border rounded-lg" />
                  <button type="button" onClick={handleAddressLookup} disabled={addrLoading} className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold flex items-center gap-1 whitespace-nowrap">
                    <Search size={13} /> {addrLoading ? '조회중...' : '영문주소 변환'}
                  </button>
                </div>
                {engAddr && <p className="text-[11px] text-teal-700 font-semibold mt-1">EN: {engAddr}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">지하철역</label>
                <input value={f.subway} onChange={(e) => setF({ ...f, subway: e.target.value })} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">거래유형</label>
                <select value={f.transType} onChange={(e) => setF({ ...f, transType: e.target.value })} className="w-full p-2.5 border rounded-lg">
                  {['월세', '전세', '단기임대'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">방 구조</label>
                <select value={f.roomType} onChange={(e) => setF({ ...f, roomType: e.target.value })} className="w-full p-2.5 border rounded-lg">
                  {['원룸', '투룸', '오피스텔', '아파트'].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">보증금(만원)</label>
                <input type="number" value={f.deposit} onChange={(e) => setF({ ...f, deposit: e.target.value })} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">월세 / 관리비</label>
                <div className="flex gap-1.5">
                  <input type="number" value={f.rent} onChange={(e) => setF({ ...f, rent: e.target.value })} className="w-1/2 p-2.5 border rounded-lg" title="월세" />
                  <input type="number" value={f.fee} onChange={(e) => setF({ ...f, fee: e.target.value })} className="w-1/2 p-2.5 border rounded-lg" title="관리비" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  전용 {f.areaM2}m² (<span className="text-teal-700">{(Number(f.areaM2 || 0) / 3.3058).toFixed(1)}평</span>)
                </label>
                <input type="number" step="0.1" value={f.areaM2} onChange={(e) => setF({ ...f, areaM2: e.target.value })} className="w-full p-2.5 border rounded-lg" />
              </div>
            </div>

            {/* 직방·다방 스타일 건물 상세 스펙 입력 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <label className="font-bold text-slate-700 block mb-1">해당층 / 총층</label>
                <input value={f.floor} onChange={(e) => setF({ ...f, floor: e.target.value })} placeholder="3층 / 5층" className="w-full p-2 border rounded-lg bg-white" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">방향</label>
                <select value={f.direction} onChange={(e) => setF({ ...f, direction: e.target.value })} className="w-full p-2 border rounded-lg bg-white">
                  {['남향', '남동향', '동향', '서향', '북향'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">입주가능일</label>
                <input value={f.moveInDate} onChange={(e) => setF({ ...f, moveInDate: e.target.value })} placeholder="즉시입주 가능" className="w-full p-2 border rounded-lg bg-white" />
              </div>
              <div className="flex flex-col justify-center gap-1.5 pt-3">
                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={f.elevator} onChange={(e) => setF({ ...f, elevator: e.target.checked })} className="accent-teal-700" />
                  엘리베이터 있음
                </label>
                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={f.parking} onChange={(e) => setF({ ...f, parking: e.target.checked })} className="accent-teal-700" />
                  주차 가능
                </label>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">포함 옵션 선택</label>
              <div className="flex flex-wrap gap-1.5">
                {ROOM_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setF({ ...f, options: f.options.includes(opt) ? f.options.filter((x) => x !== opt) : [...f.options, opt] })}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 ${f.options.includes(opt) ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200'}`}
                  >
                    {f.options.includes(opt) && <Check size={12} />}{opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">방 사진 업로드 ({photos.length}/8장)</label>
                <div className="flex gap-2">
                  {photos.length > 0 && (
                    <button type="button" onClick={() => setPhotos([])} className="text-[11px] text-rose-600 font-bold">전체 비우기</button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPhotos(PRESET_IMAGES.map((url, idx) => ({ id: `s-${idx}`, url, file: null, isSample: true })))}
                    className="text-[11px] bg-white px-2.5 py-1 rounded border font-bold text-slate-700"
                  >
                    샘플 사진 채우기
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="h-20 rounded-lg border-2 border-dashed border-teal-500/60 bg-white hover:bg-teal-50 flex flex-col items-center justify-center cursor-pointer text-teal-800">
                  <ImagePlus size={18} />
                  <span className="text-[11px] font-bold mt-1">사진 추가</span>
                  <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
                </label>
                {photos.map((p, idx) => (
                  <div key={p.id} className={`relative h-20 rounded-lg overflow-hidden border-2 ${idx === 0 ? 'border-teal-600' : 'border-slate-200'}`}>
                    <img src={p.url} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && <span className="absolute top-1 left-1 bg-teal-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">대표</span>}
                    <button type="button" onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== p.id))} className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded-full">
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
                  <button
                    type="button"
                    key={tag}
                    onClick={() => setF({ ...f, tags: f.tags.includes(tag) ? f.tags.filter((x) => x !== tag) : [...f.tags, tag] })}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${f.tags.includes(tag) ? 'bg-teal-700 text-white border-teal-700' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                  >
                    {f.tags.includes(tag) && <Check size={12} />}{tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">매물 설명 (한국어 & 영문 자동 번역)</label>
                <button type="button" onClick={handleTranslate} className="text-teal-700 font-bold flex items-center gap-1 text-[11px] bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                  <Sparkles size={12} /> AI 6개국어 자동 번역 (EN/VN/TH/CN/UZ)
                </button>
              </div>
              <textarea rows={2} value={f.descKr} onChange={(e) => setF({ ...f, descKr: e.target.value })} className="w-full p-2.5 border rounded-lg" />
              <textarea rows={2} value={f.descEn} onChange={(e) => setF({ ...f, descEn: e.target.value })} placeholder="영문 번역 결과 (저장 시 VN/TH/CN/UZ 자동 포함)" className="w-full p-2.5 border rounded-lg bg-slate-50" />
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-5 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-sm"
                >
                  취소
                </button>
              )}
              <button type="submit" disabled={submitting} className="flex-1 py-3 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-extrabold rounded-xl shadow text-sm flex items-center justify-center gap-2">
                {submitting && <Loader2 size={16} className="animate-spin" />}
                {submitting
                  ? (editingId ? '수정 사항 저장 중...' : '클라우드에 매물 등록 중...')
                  : (editingId ? '매물 수정 저장 완료' : '클라우드 매물 등록 완료')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}