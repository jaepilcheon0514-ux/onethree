import React, { useState } from 'react'
import { Globe, ShieldCheck, MapPin, Wallet, TrendingUp, BookOpen, DollarSign, CheckCircle2, X } from 'lucide-react'

export default function ExpatGuideModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('1')

  if (!isOpen) return null

  const tabLabels = { '1': '경제/투자', '2': '어학/취업', '3': '예산/비용 관리' }

  const visaRegions = [
    { type: 'D-2(어학연수)', icon: BookOpen, color: 'blue', regions: '미국 중심, 영구이민 경로가 열려 있습니다.' },
    { type: 'E-7/E-9(취업비자)', icon: TrendingUp, color: 'emerald', regions: '한국 내 취업 가능한 외국인을 위한 비자입니다.' },
    { type: 'F-4/F-5(친족체류)', icon: Wallet, color: 'amber', regions: '대한민국 국민과 영주권자와의 가족관계로 가능합니다.' }
  ]

  const terms = [
    { kr: '보증금 (Deposit)', desc: '집을 계약할 때 집주인에게 미리 내야 하는 보증금입니다. 퇴거 시 잔고 반환.' },
    { kr: '월세 (Wolse)', desc: '월 세입금을 의미합니다. 보증금은 별도로 치며, 월세만 매달 납부합니다.' },
    { kr: '관리비 (Maintenance)', desc: '공유 부지 관리비, 수도광열료 등 건물 유지보수 비용입니다.' },
    { kr: 'ARC(전입신고)', desc: '외국인 거주지 신고 시 필요한 절차로, 주소가 변경되면 14 일 이내 신고해야 합니다.' }
  ]

  const initialCosts = { deposit: '', monthlyRent: '', maintenanceFee: 15, brokerFee: '' }
  const [costData, setCostData] = useState(initialCosts)

  const calculateTotal = () => {
    const totalKRW = (Number(costData.deposit || 0) + Number(costData.monthlyRent || 0) + Number(costData.maintenanceFee || 0) + Number(costData.brokerFee || 0))
    return { totalKRW, totalUSD: Math.round(totalKRW / 1.38) }
  }

  const currentCost = calculateTotal()

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-[60] p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="bg-white text-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-teal-600 to-emerald-700 text-white">
          <div className="flex items-center gap-2">
            <Globe size={20} />
            <h2 className="text-xl font-extrabold">{tabLabels[activeTab]}</h2>
          </div>
          <button onClick={onClose} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition"><X size={20} /></button>
        </div>

        {/* 탭 메뉴 */}
        <div className="flex border-b bg-slate-50 text-xs font-bold text-slate-600">
          {[1, 2, 3].map((i) => (
            <button key={i} onClick={() => setActiveTab(String(i))} className={`flex-1 py-3 flex items-center justify-center gap-1.5 transition ${activeTab === String(i) ? 'bg-white border-t text-teal-700' : 'hover:bg-slate-100 text-slate-400'}`}>
              <span className={i === 1 ? 'text-book-open': i === 2 ? 'text-map-pin': 'text-wallet'} size={14} /> {tabLabels[String(i)]}
            </button>
          ))}
        </div>

        {/* 콘텐츠 영역 */}
        <div className="p-5 overflow-y-auto flex-1 space-y-6">
          {/* 탭 1: 경제/투자 */}
          {activeTab === '1' && (
            <div className="space-y-4">
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 space-y-3">
                <h3 className="font-bold text-teal-800 flex items-center gap-2"><TrendingUp size={16} /> 투자 가이드라인</h3>
                {visaRegions.map((v) => (
                  <div key={v.type} className="flex items-start gap-3 bg-white border border-teal-100 rounded-lg p-3 hover:shadow-sm transition">
                    <v.icon size={24} className={`shrink-0 text-${v.color}-600`} />
                    <div>
                      <p className="font-bold text-slate-800">{v.type}</p>
                      <p className="text-xs text-slate-500 mt-1">{v.regions}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <h3 className="font-bold text-emerald-800 flex items-center gap-2"><CheckCircle2 size={16} /> 전입 체크리스트</h3>
                <ul className="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
                  <li>보증금 확인 및 계약서 검토 (계약일 14 일 내)</li>
                  <li>월세 산출액 공인중개사 신고 여부</li>
                  <li>전입신고 후 주민센터 등록 (14 일 이내)</li>
                  <li>최소 임대기간 확인 (Short-term/1 년 미만)</li>
                </ul>
              </div>
            </div>
          )}

          {/* 탭 2: 어학/취업 */}
          {activeTab === '2' && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-slate-700 flex items-center gap-2"><BookOpen size={16} /> 어학/취업 정보</h3>
              {terms.map((item, i) => (
                <div key={i} className="text-xs bg-white p-3 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-teal-800">{item.kr}: </span>
                  <span className="text-slate-600">{item.desc}</span>
                </div>
              ))}
            </div>
          )}

          {/* 탭 3: 예산/비용 관리 */}
          {activeTab === '3' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600">보증금 (만원)</label>
                  <input type="number" value={costData.deposit} onChange={(e) => setCostData({ ...costData, deposit: e.target.value })} placeholder="예 300" className="w-full px-3 py-2 mt-1 border rounded text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">월세 (만원)</label>
                  <input type="number" value={costData.monthlyRent} onChange={(e) => setCostData({ ...costData, monthlyRent: e.target.value })} placeholder="예 70" className="w-full px-3 py-2 mt-1 border rounded text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">관리비 (월, 만원)</label>
                <input type="number" value={costData.maintenanceFee} onChange={(e) => setCostData({ ...costData, maintenanceFee: Number(e.target.value) })} className="w-full px-3 py-2 mt-1 border rounded text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">중개수수료 (총 임대료의 1~3 %, 월세 포함)</label>
                <input type="number" value={costData.brokerFee} onChange={(e) => setCostData({ ...costData, brokerFee: e.target.value })} placeholder="예 1~3 개월 분 세입금 (선택)" className="w-full px-3 py-2 mt-1 border rounded text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>

              <button onClick={() => setCostData({ deposit: '', monthlyRent: '', maintenanceFee: 15, brokerFee: '' })} className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded transition">값 초기화</button>

              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200 rounded-xl p-4 space-y-3">
                <h3 className="font-bold text-teal-800 flex items-center gap-2"><DollarSign size={16} /> 총 비용 산출</h3>
                <div className="flex justify-between text-xs"><span className="text-slate-600">보증금:</span><span className="font-bold text-slate-800">{costData.deposit || 0} 만원</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-600">월세:</span><span className="font-bold text-slate-800">{costData.monthlyRent || 0} 만원</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-600">관리비 (1 개월):</span><span className="font-bold text-slate-800">{costData.maintenanceFee || 0} 만원</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-600">중개수수료:</span><span className="font-bold text-slate-800">{costData.brokerFee || 0} 만원</span></div>
              </div>

              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-xl p-4 text-white shadow-md">
                <div className="text-center space-y-1"><p className="text-[11px] opacity-80">총 비용 산출</p><p className="text-3xl font-extrabold">{currentCost.totalKRW.toLocaleString()} 만원</p><p className="text-lg font-bold opacity-90">~${currentCost.totalUSD.toLocaleString()}/mo</p></div>
              </div>
            </div>
          )}
        </div>

        {/* 푸터 */}
        <div className="p-3 border-t bg-slate-50 text-center text-[11px] text-slate-400">OneThree 에서 제공하는 이민 가이드를 이용해 주세요. 좋은 일상이 await 하고 있습니다.</div>
      </div>
    </div>
  )
}


