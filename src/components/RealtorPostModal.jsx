import React, { useState, useRef } from 'react'
import { X, Upload, Image as ImageIcon, MapPin, Tag } from 'lucide-react'

const autoTranslate = (krText) => {
  return krText.replace(/홍대/g, 'Hongdae').replace(/강남/g, 'Gangnam').replace(/이태원/g, 'Itaewon')
}

export default function RealtorPostModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    title: '', city: '서울', district: '홍대입구', neighborhood: '', subway: '', propertyType: '원룸',
    transactionType: '월세', deposit: '', monthlyRent: '', maintenanceFee: '', tags: ['English-Speaking Agent'], descriptionKR: ''
  })
  const fileInputRef = useRef(null)

  if (!isOpen) return null

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    setFormData({ ...formData, uploadedImages: [...formData.uploadedImages, ...files.map(f => URL.createObjectURL(f))] })
  }

  const handleSubmit = () => {
    const newListing = { id: `ONETHREE-${Date.now()}`, title: formData.title, city: formData.city, district: formData.district, tags: formData.tags }
    localStorage.setItem('onethree_shared_listings', JSON.stringify([...JSON.parse(localStorage.getItem('onethree_shared_listings') || []), newListing]))
    alert('✅ 매물 등록 성공!')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-xl font-bold text-teal-800 flex items-center gap-2"><Upload size={20}/> 📸 매물 등록 (Post Listing)</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition"><X size={20}/></button>

        </div>

        <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {step === 1 && (
            <div className="space-y-4">
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">제목</label><input placeholder="예: 홍대입구 near Hongdae 원룸" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1"><MapPin size={16}/> 지역</label><input placeholder="예: 서울 홍대입구" value={formData.city + ' ' + formData.district} onChange={(e) => { const [city, district] = e.target.value.split(' ', 2); setFormData({...formData, city: city || '서울', district: district || '홍대입구'})}} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">지하철 역</label><input placeholder="예: 홍대입구역" value={formData.subway} onChange={(e) => setFormData({...formData, subway: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /></div>
              <div className="grid grid-cols-2 gap-3"><label className="block text-xs font-semibold text-slate-700 mb-1">부동산 유형</label><select value={formData.propertyType} onChange={(e) => setFormData({...formData, propertyType: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none"><option>원룸</option><option>오피스텔</option><option>빌라</option><option>연립/다가구</option></select><label className="block text-xs font-semibold text-slate-700 mb-1">거래 유형</label><select value={formData.transactionType} onChange={(e) => setFormData({...formData, transactionType: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none"><option>월세</option><option>전세</option><option>매매</option></select></div>
              <div className="grid grid-cols-2 gap-3"><label className="block text-xs font-semibold text-slate-700 mb-1">보증금 (만원)</label><input type="number" placeholder="예: 3000" value={formData.deposit} onChange={(e) => setFormData({...formData, deposit: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /><label className="block text-xs font-semibold text-slate-700 mb-1">월세 (만원)</label><input type="number" placeholder="예: 80" value={formData.monthlyRent} onChange={(e) => setFormData({...formData, monthlyRent: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">관리비 (만원)</label><input type="number" placeholder="예: 15" value={formData.maintenanceFee} onChange={(e) => setFormData({...formData, maintenanceFee: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-2"><Tag size={16}/> 태그</label><input list="tags" placeholder="예: English-Speaking Agent, 단기임대" value={formData.tags.join(',')} onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(t => t.trim())})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none" /><datalist id="tags"><option value="English-Speaking Agent"/><option value="단기임대"/><option value="풀옵션"/><option value="ARC 전입신고"/></datalist></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1">설명의사</label><textarea rows={2} placeholder="예: 홍대입구에 위치한 원룸으로..." value={formData.descriptionKR} onChange={(e) => setFormData({...formData, descriptionKR: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 outline-none resize-none" /></div>
              <div className="flex justify-end pt-4"><button onClick={() => setStep(2)} className="px-6 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-bold transition">다음 단계: 사진 업로드</button></div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div><span className="text-xs font-semibold text-slate-700 mb-2 block flex items-center gap-2"><ImageIcon size={16}/> 📸 업로드할 사진 추가</span><input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="w-full py-3 border-2 border-dashed border-slate-300 hover:border-teal-400 hover:bg-teal-50 rounded-lg flex items-center justify-center gap-2 text-sm text-slate-600 transition"><Upload size={18}/> 📷 업로드할 사진 선택</button></div>
              {formData.uploadedImages.length > 0 && <div className="grid grid-cols-4 gap-2 mb-4">{formData.uploadedImages.map((img, idx) => <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border-2 border-teal-200 group"><img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" /><button onClick={() => setFormData({...formData, uploadedImages: formData.uploadedImages.filter((_, i) => i !== idx)})} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><X size={20} className="text-white" /></button></div>)}</div>}
              <div className="flex gap-3 pt-4"><button onClick={() => setStep(1)} className="flex-1 py-3 border border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-semibold transition">이전</button><button onClick={handleSubmit} className="flex-1 py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-bold shadow transition">매물 등록</button></div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}