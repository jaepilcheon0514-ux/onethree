import React, { useState } from 'react'
import {
  X, ShieldCheck, Receipt, CheckCircle2, RotateCcw, FileText, Crown, Rocket
} from 'lucide-react'

const DEAL_STATUS_META = {
  escrow_paid: { label: '에스크로 예치 완료 · 매물 선점', cls: 'bg-teal-100 text-teal-800' },
  contract_signed: { label: '전자계약 서명 완료 · 입주 대기', cls: 'bg-indigo-100 text-indigo-800' },
  settled: { label: '입주 확인 & 임대인 정산 완료', cls: 'bg-emerald-100 text-emerald-800' },
  refund_requested: { label: '안심 환불 심사/처리 완료', cls: 'bg-rose-100 text-rose-700' }
}

export default function MyDealsModal({
  isOpen,
  commerceState,
  onClose,
  onUpdateDealStatus,
  onOpenMembership
}) {
  const [tab, setTab] = useState('deals')

  if (!isOpen) return null

  const deals = commerceState?.deals || []
  const payments = commerceState?.payments || []
  const boostedCount = Object.keys(commerceState?.boostedListings || {}).length

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-teal-300">
              ONETHREE ESCROW & WALLET CENTER
            </p>
            <h2 className="text-base sm:text-lg font-black">내 에스크로 거래 · 전자계약 · 결제 내역</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close deals modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-4 bg-slate-50 border-b border-slate-200">
          <div className="bg-white rounded-xl p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-500">임차인 멤버십</p>
            <p className="text-sm font-black text-teal-800 uppercase flex items-center gap-1 mt-0.5">
              <Crown size={13} className="text-amber-500" /> {commerceState?.buyerPlan || 'FREE'}
            </p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-500">판매자/중개사 플랜</p>
            <p className="text-sm font-black text-slate-900 uppercase mt-0.5">
              {(commerceState?.sellerPlan || 'seller_free').replace('seller_', '')}
            </p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-500">진행 중인 에스크로</p>
            <p className="text-sm font-black text-indigo-700 mt-0.5">{deals.length}건</p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-500">상위 부스트 매물</p>
            <p className="text-sm font-black text-amber-600 flex items-center gap-1 mt-0.5">
              <Rocket size={13} /> {boostedCount}건
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('deals')}
              className={`px-3.5 py-2 text-xs font-extrabold border-b-2 transition ${
                tab === 'deals' ? 'border-teal-700 text-teal-800' : 'border-transparent text-slate-500'
              }`}
            >
              에스크로 거래 · 전자계약 ({deals.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('payments')}
              className={`px-3.5 py-2 text-xs font-extrabold border-b-2 transition ${
                tab === 'payments' ? 'border-teal-700 text-teal-800' : 'border-transparent text-slate-500'
              }`}
            >
              전체 결제 영수증 ({payments.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose()
              if (onOpenMembership) onOpenMembership('buyer')
            }}
            className="mb-1.5 px-3 py-1 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-lg text-[11px] font-black transition"
          >
            + 멤버십 / 부스트 업그레이드
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto onethree-scroll flex-1 space-y-3">
          {tab === 'deals' ? (
            deals.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <ShieldCheck size={36} className="mx-auto text-slate-300" />
                <p className="text-sm font-extrabold text-slate-700">아직 체결된 에스크로 거래가 없습니다.</p>
                <p className="text-xs text-slate-500">
                  원하는 매물 상세 화면에서 [에스크로 안심 가계약 결제]를 누르면 즉시 계약·서명·예치가 진행됩니다.
                </p>
              </div>
            ) : (
              deals.map((deal) => {
                const st = DEAL_STATUS_META[deal.status] || DEAL_STATUS_META.escrow_paid
                return (
                  <div key={deal.id} className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-slate-50/50">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${st.cls}`}>
                            {st.label}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">{deal.id}</span>
                        </div>
                        <h3 className="text-sm font-black text-slate-900 mt-1">{deal.listingTitle}</h3>
                        <p className="text-xs text-slate-600">
                          보증금 {deal.depositMan}만 / 월세 {deal.monthlyRentMan}만 · 입주예정일 {deal.moveInDate}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-500">에스크로 예치금</p>
                        <p className="text-base font-black text-teal-800">₩{Number(deal.totalPaidKrw || 0).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
                      <div className="flex items-center gap-3 text-slate-600">
                        <span className="flex items-center gap-1 font-semibold">
                          <FileText size={13} className="text-teal-700" /> 계약자: {deal.buyerName} ({deal.buyerContact})
                        </span>
                        {deal.signatureData && (
                          <img
                            src={deal.signatureData}
                            alt="Signature"
                            className="h-8 bg-white border border-slate-200 rounded px-2"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {deal.status !== 'settled' && deal.status !== 'refund_requested' && (
                          <>
                            <button
                              type="button"
                              onClick={() => onUpdateDealStatus(deal.id, 'settled')}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-lg flex items-center gap-1 transition"
                            >
                              <CheckCircle2 size={13} /> 입주·ARC 확인 완료 (정산 승인)
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateDealStatus(deal.id, 'refund_requested')}
                              className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold rounded-lg flex items-center gap-1 transition"
                            >
                              <RotateCcw size={12} /> 안심 환불 요청
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )
          ) : payments.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Receipt size={34} className="mx-auto text-slate-300" />
              <p className="text-sm font-extrabold text-slate-700">결제 영수증 내역이 없습니다.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {payments.map((p) => (
                <div key={p.id} className="p-3.5 flex items-center justify-between gap-3 bg-white hover:bg-slate-50">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        승인완료
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{p.id}</span>
                    </div>
                    <p className="text-xs font-extrabold text-slate-900 mt-1">{p.title}</p>
                    {p.subtitle && <p className="text-[11px] text-slate-500">{p.subtitle}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-black text-slate-900">₩{Number(p.amountKrw || 0).toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
