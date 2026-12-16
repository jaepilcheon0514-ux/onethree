import React, { useState } from 'react'
import { Globe, MapPin, Wallet, TrendingUp, BookOpen, DollarSign, CheckCircle2, X } from 'lucide-react'
import { getT } from '../lib/i18n'

const INITIAL_COSTS = { deposit: '500', monthlyRent: '55', maintenanceFee: '8', brokerFee: '25' }

export default function ExpatGuideModal({ isOpen, onClose, lang = 'KR' }) {
  const [activeTab, setActiveTab] = useState('1')
  const [costData, setCostData] = useState(INITIAL_COSTS)

  if (!isOpen) return null

  const t = getT(lang)
  const isKr = lang === 'KR'
  const tabLabels = isKr
    ? { '1': '비자별 거주 가이드', '2': '임대차 핵심 용어', '3': '초기 정착 예산 계산' }
    : { '1': 'Visa & Area Guide', '2': 'Key Lease Terms', '3': 'Move-in Budget' }

  const visaRegions = isKr
    ? [
        {
          type: 'D-2 / D-4 (유학·어학연수)',
          icon: BookOpen,
          iconClass: 'text-blue-600',
          regions: '홍대·신촌·성수·경북대·계명대 등 대학가 역세권 원룸 및 ARC 전입신고 필수'
        },
        {
          type: 'E-7 / E-9 (전문취업·근로)',
          icon: TrendingUp,
          iconClass: 'text-emerald-600',
          regions: '강남·이태원·송도·해운대·서대구 산업단지 인접 오피스텔 및 단기·장기 임대'
        },
        {
          type: 'F-4 / F-5 (재외동포·영주)',
          icon: Wallet,
          iconClass: 'text-amber-600',
          regions: '장기 전세·투룸·아파트 계약 가능, 확정일자 및 보증보험 가입 권장'
        }
      ]
    : [
        {
          type: 'D-2 / D-4 (Student & Language Visa)',
          icon: BookOpen,
          iconClass: 'text-blue-600',
          regions: 'University hubs (Hongdae, Seongsu, KNU, Keimyung) with ARC address registration support.'
        },
        {
          type: 'E-7 / E-9 (Work & Skilled Visa)',
          icon: TrendingUp,
          iconClass: 'text-emerald-600',
          regions: 'Gangnam, Itaewon, Songdo, Haeundae & Industrial complexes (Officetel / Short-Term).'
        },
        {
          type: 'F-4 / F-5 (Overseas Korean & PR)',
          icon: Wallet,
          iconClass: 'text-amber-600',
          regions: 'Long-term Jeonse / Two-Room / Apartment leases with Fixed Date & deposit insurance.'
        }
      ]

  const terms = isKr
    ? [
        { kr: '보증금 (Deposit)', desc: '집을 계약할 때 임대인에게 예치하는 금액으로, 계약 종료 및 퇴거 시 돌려받습니다.' },
        { kr: '월세 (Wolse)', desc: '보증금과 별도로 매월 정기적으로 납부하는 월 임대료입니다.' },
        { kr: '관리비 (Maintenance)', desc: '공용 청소, 엘리베이터, 수도·인터넷 등 건물 유지에 필요한 고정 비용입니다.' },
        { kr: 'ARC 전입신고 & 확정일자', desc: '외국인등록증 체류지 변경 신고(이사 후 14일 이내)와 보증금 보호를 위한 필수 절차입니다.' }
      ]
    : [
        { kr: 'Deposit (Bojeung-geum)', desc: 'Refundable security deposit held by the landlord until the end of the lease.' },
        { kr: 'Monthly Rent (Wolse)', desc: 'Recurring monthly rent paid separately from the security deposit.' },
        { kr: 'Maintenance Fee (Gwanri-bi)', desc: 'Fixed monthly building fee covering cleaning, elevator, water, or internet.' },
        { kr: 'ARC Registration & Fixed Date', desc: 'Mandatory address registration within 14 days of moving in to legally protect your deposit.' }
      ]

  const checklist = isKr
    ? [
        '등기부등본 소유자 일치 여부 및 근저당권 설정 확인',
        '계약 전 외국인등록증(ARC) 체류지 변경 신고 가능 여부 확인',
        '관리비 포함 항목(수도·인터넷·가스) 및 공과금 정산 기준 확인',
        '입주일로부터 14일 이내 관할 주민센터/출입국사무소 전입신고 완료'
      ]
    : [
        'Verify landlord identity and mortgages on the official property registry (Deunggibu)',
        'Confirm ARC address registration eligibility before signing the contract',
        'Check which utilities (water, Wi-Fi, gas) are included in the maintenance fee',
        'Complete ARC address change filing within 14 days of your move-in date'
      ]

  const totalKRW =
    Number(costData.deposit || 0) +
    Number(costData.monthlyRent || 0) +
    Number(costData.maintenanceFee || 0) +
    Number(costData.brokerFee || 0)
  const totalUSD = Math.round((totalKRW * 10000) / 1380)

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-[60] p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="bg-white text-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-teal-700 to-emerald-800 text-white">
          <div className="flex items-center gap-2">
            <Globe size={20} />
            <h2 className="text-lg sm:text-xl font-extrabold">{t.guide} · {tabLabels[activeTab]}</h2>
          </div>
          <button onClick={onClose} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition min-w-[40px] min-h-[40px] flex items-center justify-center">
            <X size={20} />
          </button>
        </div>

        <div className="flex border-b bg-slate-50 text-xs font-bold text-slate-600">
          {[
            { id: '1', icon: BookOpen },
            { id: '2', icon: MapPin },
            { id: '3', icon: Wallet }
          ].map((tab) => {
            const IconComp = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 px-2 flex items-center justify-center gap-1.5 transition ${
                  activeTab === tab.id ? 'bg-white border-b-2 border-teal-700 text-teal-800' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <IconComp size={14} /> {tabLabels[tab.id]}
              </button>
            )
          })}
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-6">
          {activeTab === '1' && (
            <div className="space-y-4">
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 space-y-3">
                <h3 className="font-bold text-teal-800 flex items-center gap-2">
                  <TrendingUp size={16} /> {isKr ? '비자 유형별 추천 거주 지역 & 유의사항' : 'Recommended Areas & Tips by Visa Type'}
                </h3>
                {visaRegions.map((v) => {
                  const IconComp = v.icon
                  return (
                    <div key={v.type} className="flex items-start gap-3 bg-white border border-teal-100 rounded-lg p-3 hover:shadow-sm transition">
                      <IconComp size={22} className={`shrink-0 mt-0.5 ${v.iconClass}`} />
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{v.type}</p>
                        <p className="text-xs text-slate-600 mt-1">{v.regions}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 size={16} /> {isKr ? '입주 전 안전 체크리스트' : 'Pre-Lease Safety Checklist'}
                </h3>
                <ul className="text-xs text-slate-700 mt-2 space-y-1.5 list-disc list-inside">
                  {checklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === '2' && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <BookOpen size={16} /> {t.termsTitle}
              </h3>
              {terms.map((item, i) => (
                <div key={i} className="text-xs bg-white p-3 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-teal-800">{item.kr}: </span>
                  <span className="text-slate-600">{item.desc}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === '3' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600">{isKr ? '보증금 (만원)' : 'Deposit (10k KRW)'}</label>
                  <input
                    type="number"
                    value={costData.deposit}
                    onChange={(e) => setCostData({ ...costData, deposit: e.target.value })}
                    placeholder="500"
                    className="w-full px-3 py-2 mt-1 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">{isKr ? '월세 (만원)' : 'Monthly Rent (10k KRW)'}</label>
                  <input
                    type="number"
                    value={costData.monthlyRent}
                    onChange={(e) => setCostData({ ...costData, monthlyRent: e.target.value })}
                    placeholder="55"
                    className="w-full px-3 py-2 mt-1 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">{isKr ? '첫 달 관리비 (만원)' : '1st Month Maintenance (10k KRW)'}</label>
                  <input
                    type="number"
                    value={costData.maintenanceFee}
                    onChange={(e) => setCostData({ ...costData, maintenanceFee: e.target.value })}
                    className="w-full px-3 py-2 mt-1 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600">{isKr ? '예상 중개보수 (만원)' : 'Est. Brokerage Fee (10k KRW)'}</label>
                  <input
                    type="number"
                    value={costData.brokerFee}
                    onChange={(e) => setCostData({ ...costData, brokerFee: e.target.value })}
                    placeholder="25"
                    className="w-full px-3 py-2 mt-1 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              <button
                onClick={() => setCostData(INITIAL_COSTS)}
                className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
              >
                {t.reset}
              </button>

              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200 rounded-xl p-4 space-y-2">
                <h3 className="font-bold text-teal-800 flex items-center gap-2 text-xs">
                  <DollarSign size={15} /> {isKr ? '입주 시 필요 초기 자금 내역' : 'Initial Move-in Funds Breakdown'}
                </h3>
                <div className="flex justify-between text-xs"><span className="text-slate-600">Deposit:</span><span className="font-bold text-slate-800">{Number(costData.deposit || 0)}만원</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-600">1st Month Rent:</span><span className="font-bold text-slate-800">{Number(costData.monthlyRent || 0)}만원</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-600">1st Month Fee:</span><span className="font-bold text-slate-800">{Number(costData.maintenanceFee || 0)}만원</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-600">Brokerage Fee:</span><span className="font-bold text-slate-800">{Number(costData.brokerFee || 0)}만원</span></div>
              </div>

              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-xl p-4 text-white shadow-md">
                <div className="text-center space-y-1">
                  <p className="text-[11px] opacity-85">{isKr ? '총 초기 정착 예상 자금 (Initial Move-in Total)' : 'Total Initial Move-in Cost'}</p>
                  <p className="text-3xl font-extrabold">{totalKRW.toLocaleString()}만원</p>
                  <p className="text-base font-bold opacity-90">~${totalUSD.toLocaleString()} USD</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t bg-slate-50 text-center text-[11px] text-slate-400">
          OneThree · {t.trustBanner}
        </div>
      </div>
    </div>
  )
}
